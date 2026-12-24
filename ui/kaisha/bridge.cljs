(ns kaisha.bridge
  "React UI（react/）が使う、純粋な規則への窓口（AWAI-4507）。

  規則は src/kaisha/*.cljc のまま唯一の根拠で、ここは呼び出して JSON にするだけ。
  法・承認・会計の判定を TypeScript へ複製しない。状態と操作は EDN の文字列で受け渡す
  （キーワードの名前空間を落とさないため）。返り値のキーワードは \"ns/name\" の文字列になる。
  shadow-cljs の :esm ビルド（build :rules）が export する。"
  (:require [clojure.string :as str]
            [cljs.reader :as edn]
            [kaisha.app :as app]
            [kaisha.approval :as approval]
            [kaisha.books :as books]
            [kaisha.chat :as chat]
            [kaisha.company :as co]
            [kaisha.date :as d]
            [kaisha.deadlines :as dl]
            [kaisha.i18n :as i18n]
            [kaisha.identity :as idn]
            [kaisha.law :as law]
            [kaisha.meeting :as mt]
            [kaisha.procedures :as proc]
            [kaisha.ringi :as ringi]
            [kaisha.screen :as screen]))

(defn- kname [k]
  (if (keyword? k) (if-let [n (namespace k)] (str n "/" (name k)) (name k)) (str k)))

(defn- ->js* [x]
  (cond
    (nil? x) nil
    (keyword? x) (kname x)
    (map? x) (let [o (js-obj)] (doseq [[k v] x] (aset o (kname k) (->js* v))) o)
    (set? x) (to-array (map ->js* (sort-by str x)))
    (sequential? x) (to-array (map ->js* x))
    (fn? x) nil
    :else x))

(defn- read-edn [s] (edn/read-string s))

;; 直近の状態の読み取りを覚えておく（画面ごとに何度も呼ぶため）。
(defonce ^:private cache (atom nil))

(defn- parsed [edn-text]
  (let [[k v] @cache]
    (if (= k edn-text)
      v
      (let [s (app/parse-state edn-text)]
        (when s (reset! cache [edn-text s]))
        s))))

(defn- require-state [edn-text]
  (or (parsed edn-text) (throw (js/Error. "KAISHA_INVALID_STATE"))))

;; ---------------------------------------------------------------- 状態

(defn ^:export initial-state [] (pr-str (app/sample)))

(defn ^:export parse-state
  "保存した文字列を v2 の状態にして EDN で返す。壊れた値・移せない v1 は null。"
  [text]
  (some-> (app/parse-state text) pr-str))

(defn ^:export state-json [state-edn] (->js* (require-state state-edn)))

(defn ^:export dispatch
  "操作（EDN）を 1 つ適用する。{state, error, problems}。拒まれたら state は元のまま。"
  [state-edn event-edn]
  (let [res (app/dispatch (require-state state-edn) (read-edn event-edn))]
    (->js* {:state (pr-str (:state res)) :error (:error res) :problems (:problems res)})))

(defn ^:export t
  ([lang k] (t lang k nil))
  ([lang k params]
   (i18n/t (keyword lang) (keyword (str/replace k #"^:" ""))
           (into {} (map (fn [[pk pv]] [(keyword pk) pv])) (js->clj (or params #js {}))))))

(defn ^:export has-msg [lang k]
  (some? (get-in i18n/messages [(keyword lang) (keyword k)])))

(defn ^:export missing-keys [] (->js* (i18n/missing-keys)))

;; ---------------------------------------------------------------- 画面の投影（ui.cljs の計算を、規則の呼び出しとして切り出したもの）

(defn- reviewed? [] (= :reviewed (:review/status law/pack)))

(defn- officer-row [c o]
  (let [rep? (some #{:representative-director :representative-member} (:officer/roles o))
        role (co/term-role o)]
    {:officer o
     :term (co/officer-term c o)
     :term-role role
     :term-years (when role (co/term-years c role))
     :representative (when rep? (co/representative? c (:officer/id o)))}))

(defn- agenda-row [c m a]
  (let [v (:agenda/vote a)
        board? (= :board (:meeting/body m))]
    {:agenda a
     :chip (when (:agenda/result a)
             (if board?
               {:present (count (remove (set (:interested v)) (:present v)))
                :eligible (count (remove (set (:interested v)) (co/directors c)))
                :for (count (:for v))}
               {:for (:rights-for v) :present (:rights-present v) :total (:rights-total v)}))}))

(defn- board-items [s category]
  (vec (for [m (:meetings s) :when (= :board (:meeting/body m))
             a (:meeting/agenda m) :when (and (= :passed (get-in a [:agenda/result :status]))
                                              (= category (:agenda/matter a)))]
         [(str (:meeting/id m) "|" (:agenda/id a)) (str (:meeting/title m) " — " (:agenda/title a))])))

(defn- resolution-items [s step]
  (vec (for [m (:meetings s)
             :when (= (:meeting/body m) (if (= step :board-approved) :board :shareholders))
             a (:meeting/agenda m) :when (and (= :passed (get-in a [:agenda/result :status]))
                                              (= :approve-financials (:agenda/matter a)))]
         [(str (:meeting/id m) "|" (:agenda/id a)) (str (:meeting/title m) " — " (:agenda/title a))])))

(defn- ringi-row [s r]
  (let [c (:company s)
        rep (some #(when (some #{:representative-director :representative-member} (:officer/roles %)) %) (:company/officers c))
        st (ringi/status c r)
        res (:ringi/board-resolution r)
        [mid aid] (when res (str/split (:id res) #"/"))
        m (when mid (app/find-by :meeting/id mid (:meetings s)))]
    {:ringi r :status st :route (ringi/route c r)
     :approved-by (mapv :by (filter #(= :approve (:decision %)) (:ringi/decisions r)))
     :board-title (when m (str (:meeting/title m) " — " (:agenda/title (app/find-by :agenda/id aid (:meeting/agenda m)))))
     :board-items (when (= st :awaiting-board) (board-items s (:ringi/category r)))
     :representative (when rep {:officer/id (:officer/id rep) :officer/name (:officer/name rep)
                                :officer/authority-verified-on (:officer/authority-verified-on rep)})
     :signer (when (and rep (= st :approved)) (ringi/signer-check c r (:officer/id rep)))}))

(defn- last-fy-end [c today]
  (peek (d/fiscal-year-ends (:company/fy-end-month c) (d/add-years today -1) today)))

(defn- books-view [s today]
  (let [c (:company s) fs (:financials s) rows (:fs/rows fs)
        nxt (books/next-step c fs)]
    {:fy (last-fy-end c today)
     :rows-count (count rows)
     :summary (books/summarize rows)
     :imported-on (:fs/imported-on fs)
     :history (:fs/history fs)
     :steps (books/steps c)
     :next nxt
     :resolutions (when nxt (resolution-items s (:step nxt)))}))

(defn- chat-view [s channel]
  (let [me (:actor/id (:actor s)) space (:space s)
        chs (chat/visible-channels space me)
        current (or (some #(when (= channel (:channel/id %)) %) chs) (first chs))
        cid (:channel/id current)
        row (fn [ch] {:channel ch :unread (chat/unread-count space me (:channel/id ch))})
        msg (fn [m] {:message m :replies (chat/replies space cid (:message/id m))})]
    {:me me :current cid
     :channels (mapv row chs)
     :messages (when cid (mapv msg (chat/top-level space cid)))}))

(defn- vote-view [s meeting agenda]
  (let [c (:company s)
        m (app/find-by :meeting/id meeting (:meetings s))
        a (app/find-by :agenda/id agenda (:meeting/agenda m))
        board? (= :board (:meeting/body m))
        th (when (and a (not board?)) (mt/shareholder-thresholds c (:agenda/matter a) 1 nil))]
    (when a
      {:meeting m :agenda a :board? board?
       :notice (mt/notice-check c m)
       :undetermined? (= :undetermined (:status th))
       :directors (co/directors c)
       :law-id (if board? :kaisha/a369 (or (:source th) :kaisha/a309))})))

(defn- settings-view [s]
  (let [c (:company s)
        reps (filter #(some #{:representative-director :representative-member} (:officer/roles %)) (:company/officers c))]
    {:kk? (co/kk? c)
     :reps (count reps)
     :reps-verified (count (filter #(d/valid? (:officer/authority-verified-on %)) reps))
     :director-years (co/term-years c :director)
     :auditor-years (co/term-years c :auditor)
     :board-notice-days (mt/board-notice-days c)
     :shareholder-notice-days (mt/shareholder-notice-days c {})
     :policy (or (seq (:company/approval-policy c)) ringi/default-policy)
     :law {:sources (count law/sources) :checked-on (:pack/checked-on law/pack)
           :review-by (:pack/review-by law/pack) :reviewed? (reviewed?)}
     :roles (sort (get co/officer-roles-by-form (:company/form c)))
     :matters {:shareholders (vec (keys mt/matters))
               :board (vec (remove #{:approve-financials} (keys mt/board-matters)))}}))

(defn- places [country] (mapv (fn [[id nm]] {:id id :name nm}) (proc/subdivisions country)))

(defn- registry []
  {"home" (fn [s today]
            (let [c (:company s)]
              {:fixture (boolean (:fixture s)) :reviewed? (reviewed?)
               :items (dl/upcoming s today 400)
               :officers (mapv #(officer-row c %) (:company/officers c))
               :procedures (:procedures s)}))
   "meetings" (fn [s]
                (let [c (:company s)]
                  {:meetings (mapv (fn [m] {:meeting m :notice (mt/notice-check c m) :retention (mt/minutes-retention m)
                                            :agendas (mapv #(agenda-row c m %) (:meeting/agenda m))})
                                   (sort-by :meeting/date (:meetings s)))}))
   "vote" (fn [s meeting agenda] (vote-view s meeting agenda))
   "preview-shareholders" (fn [s matter total present for] (approval/preview-shareholders (:company s) matter total present for))
   "preview-board" (fn [s present for interested] (approval/preview-board (:company s) (set present) (set for) (set interested)))
   "ringi" (fn [s] {:items (mapv #(ringi-row s %) (reverse (:ringi s)))})
   "books" (fn [s today] (books-view s today))
   "chat" (fn [s channel] (chat-view s channel))
   "dm-id" (fn [_ a b] (chat/dm-id a b))
   "settings" (fn [s] (settings-view s))
   "validate-company" (fn [s patch] (co/validate (merge (:company s) patch)))
   "officers" (fn [s]
                (let [c (:company s)]
                  {:officers (mapv #(officer-row c %) (:company/officers c))}))
   "places" (fn [_ country] (places country))
   "place-name" (fn [_ country id] (proc/subdivision-name country id))
   "move-plan" (fn [s procedure today]
                 (let [mv (app/find-by :procedure/id procedure (:procedures s))]
                   {:procedure mv
                    :plan (when mv (proc/head-office-move-plan (:company s) mv today))
                    :added? (boolean (some #(and (= (:on %) (:moved-on mv)) (= (:kind %) :head-office-move)) (:registrations s)))}))
   ;; 記録する前の下見。state は変えない。
   "move-preview" (fn [s move today] (app/head-office-move-preview s move today))
   "identity" (fn [_] {:japan (idn/by-country :jp) :other (vec (remove #(= :jp (:country %)) idn/services))})
   "approval-preview" (fn [s op ev lang] (assoc (approval/preview s op ev {:lang lang})
                                                :op (approval/normalize-op op)))
   "screen-status" (fn [s screen-id] (screen/status s screen-id))
   "law-title" (fn [_ id] (law/short-title id))
   "books-summarize" (fn [_ rows] (books/summarize rows))})

(defn ^:export query
  "投影を 1 つ返す。name は registry のキー、args-edn は EDN のベクタ。"
  [name state-edn args-edn]
  (let [f (get (registry) name)]
    (when-not f (throw (js/Error. (str "KAISHA_UNKNOWN_QUERY: " name))))
    (->js* (apply f (require-state state-edn) (read-edn (or args-edn "[]"))))))

(defn ^:export law-title [id] (law/short-title (keyword (str/replace id #"^:" ""))))
