(ns extract
  "Run the implementation (src/kaisha/*.cljc, unchanged) for the OSDK
  conformance gate.

    cd osdk/conformance && nbb extract.cljs '<request json>'

  Request: {\"queries\": [[kind, arg…], …]}; prints one JSON result per query.
  Kinds:
    supported-forms                   → kaisha.company/supported-forms
    human-only op                     → kaisha.approval/human-only? (normalized op)
    ringi-decide {drafter by decision} → kaisha.ringi/decide on a submitted ringi
                                        whose members all hold :approve; error
                                        name, or \"ok\"
    balanced [{category amount}…]     → (:balanced? (kaisha.books/summarize rows))"
  (:require [kaisha.approval :as approval]
            [kaisha.books :as books]
            [kaisha.company :as company]
            [kaisha.ringi :as ringi]))

(def request (js->clj (js/JSON.parse (peek (vec (js->clj js/process.argv)))) :keywordize-keys true))

(defn- ringi-decide [{:keys [drafter by decision]}]
  (let [members (mapv (fn [id] {:member/id id :member/permissions [:approve]}) (distinct [drafter by]))
        c {:company/form :kk :company/members members}
        r {:ringi/drafter drafter :ringi/amount 0 :ringi/submitted-on "2026-12-01" :ringi/decisions []}
        result (ringi/decide c r {:by by :decision (keyword decision) :on "2026-12-02"})]
    (if (:ok result) "ok" (name (:error result)))))

(defn- run [[kind arg]]
  (case kind
    "supported-forms" (vec (sort (map name company/supported-forms)))
    "human-only" (approval/human-only? (approval/normalize-op arg))
    "ringi-decide" (ringi-decide arg)
    "balanced" (:balanced? (books/summarize (mapv #(update % :category keyword) arg)))))

(println (js/JSON.stringify (clj->js (mapv run (:queries request)))))
