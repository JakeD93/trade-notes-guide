const quizzes = {
  foundations: [
    ["The best offer is £50.20. A simulated buy limit is placed at £50.25, but the market immediately rises to £50.40 before any sell order reaches it. What is the most accurate conclusion?", ["It must fill at £50.20 because that was the best offer.", "It may not fill; a limit sets a worst acceptable price, not a fill guarantee.", "It converts to a market order when price moves away.", "It fills at £50.40 because the market moved up."], 1, "Separate price protection from execution certainty.", "A buy limit caps the purchase price at the limit or better. It can remain unfilled if available sellers do not meet it."],
    ["A sell stop-limit is triggered at £95. Overnight, the next available price is £92. What can happen?", ["The stop-limit guarantees a sale at exactly £95.", "It becomes a market sell that must execute at £92.", "It can become a £95 limit sell and remain unfilled while bids are below £95.", "It is cancelled automatically because the market gapped."], 2, "After triggering, a stop-limit behaves as a limit order; think about its price floor.", "A sell limit cannot execute below its limit. A gap can therefore leave the position open. Stop orders do not guarantee an exact fill."],
    ["Two markets show the same last-traded price. Market A has a narrow spread and deep book; Market B has a wide spread and little displayed size. Which statement best describes a market order?", ["It will fill at the last-traded price in both markets.", "It prioritizes execution, but Market B may have a less favorable fill or partial execution depending on order rules.", "It guarantees a better price in Market B because the spread is wide.", "It becomes a limit order in every market."], 1, "The last trade is not a promise about the price available to your order now.", "Market orders prioritize getting executed. A wide spread or thin liquidity can make the effective price worse; exact behavior depends on the venue and broker."],
    ["A candle has open 100, high 110, low 90, close 105. What can you infer about whether the low happened before the high?", ["The low necessarily happened first because the close is above open.", "The high necessarily happened first because it is the maximum.", "The OHLC values alone do not reveal the order of the high and low.", "The low and high happened at the same time."], 2, "A candle compresses a time window into four values.", "OHLC candles do not show the exact path within the interval. Different intrabar sequences can produce the same candle."],
    ["Two futures contracts each move up 4 points. Contract A is worth £2 per point; Contract B is worth £12 per point. Ignoring costs, what differs?", ["The points gained; both move 4 points, so their cash P&L is identical.", "Their cash P&L: £8 versus £48 per contract.", "Only the margin; contract multipliers never affect P&L.", "Nothing, because futures settle only at expiry."], 1, "Convert points into money using the contract's multiplier.", "Price movement alone is not cash P&L. Multiplying 4 points by each point value gives £8 and £48 before costs."],
    ["Which description of a limit order is most accurate?", ["It promises an immediate fill at the displayed price.", "It sets a price boundary; it may fill at that price or better, or not fill.", "It always fills at the next traded price after submission.", "It guarantees that a trade exits before a stop is triggered."], 1, "A limit controls acceptable price, not whether the market will trade with you.", "A limit order cannot be filled worse than its limit but may remain unfilled. Product and broker rules can add details."]
  ],
  strategies: [
    ["A rule buys after a defined upward trend signal and exits when that signal fails. Price repeatedly crosses the signal in a flat range. Which issue is most characteristic?", ["Look-ahead bias is certain.", "Trend rules can be whipsawed in choppy conditions.", "Mean reversion must be occurring.", "The rule has proven the trend family cannot work."], 1, "Consider what frequent reversals do to a direction-following rule.", "Trend-following rules may enter and exit repeatedly in sideways markets. That is a known failure mode to test, not proof that the family never works."],
    ["A mean-reversion model sells whenever price is far above a moving average. A new market regime begins and price keeps rising. What is the central risk?", ["The reference level updates too slowly or the trend persists, so the trade remains against continuing movement.", "A sell signal always becomes a buy signal after one bar.", "Mean reversion avoids drawdowns by definition.", "The moving average guarantees a return to the mean."], 0, "Ask what happens when an apparent stretch is actually a lasting change.", "Mean reversion assumes some move back toward a reference. Persistent trends can extend the move and create losses before any reversion."],
    ["A breakout rule says “buy when price breaks resistance.” Which addition most improves testability?", ["Use whichever chart interval looked best afterward.", "Define the resistance calculation, trigger timing, entry method, invalidation, exit, and no-trade conditions.", "Leave exits discretionary so the test can adapt.", "Use a different definition of resistance after each loss."], 1, "A phrase is not yet a complete rule set.", "Precise, repeatable definitions are needed to test whether the idea works and where it fails."],
    ["A signal uses the current bar's closing price, but the simulation also assumes a fill at that same close without modeling when the close became known. What should you investigate?", ["Whether the decision and fill timing use information unavailable at the time; the assumption may create look-ahead or unrealistic execution.", "Nothing; closing prices are always known before the bar closes.", "Only the color of the candle.", "Whether the strategy should double its size."], 0, "Align the information timestamp with the earliest realistic execution time.", "If a signal requires the completed close, you generally cannot assume a fill at that already-observed close without a realistic order/timing model."],
    ["You test one trend rule and one breakout rule across several markets. What conclusion is justified if one looks better in this sample?", ["That family is universally superior.", "Only that its measured result was better in this chosen sample under the stated assumptions.", "That future returns must match the sample.", "That transaction costs are irrelevant."], 1, "Distinguish an observed sample result from a universal claim.", "Strategy families do not guarantee performance. Results depend on sample period, data, market, costs, and rules."],
    ["A system buys when price is below a pre-defined band and sells after a move back toward its center. Which family best matches its hypothesis?", ["Trend following", "Mean reversion", "Breakout", "Market making by definition"], 1, "The rule expects a move toward a reference after a stretch.", "That is a mean-reversion hypothesis. It still needs precise rules and may fail if the move continues away from the reference."]
  ],
  "trade-plan": [
    ["A plan specifies entry conditions but says nothing about exits, position size, or maximum loss. Which assessment is strongest?", ["It is complete because entry is the only repeatable decision.", "It is incomplete; execution, risk, exits and review rules also matter.", "It is valid if the entry indicator is popular.", "It can be completed after seeing the first result."], 1, "A trade plan covers the whole decision process, not just the trigger.", "A usable plan defines objectives, methodology, risk management, strategies and a log/review process. Entry alone is not enough."],
    ["Your plan says stand aside when the spread is unusually wide. The setup appears, but the spread is wider than the threshold. What is the plan-consistent action?", ["Take it at double size to compensate.", "Skip it and record that the no-trade condition applied.", "Ignore the filter because the setup is rare.", "Change the threshold after the trade."], 1, "Apply the pre-written filter even when the entry looks attractive.", "A no-trade rule is part of the plan. Recording skipped setups also helps evaluate whether the filter matters."],
    ["The stop distance widens after volatility rises. Your planned loss budget stays fixed. Which adjustment is most consistent with position sizing?", ["Increase units because the stop is farther away.", "Reduce units or skip if the minimum tradable size exceeds the budget.", "Keep size unchanged because the entry signal did not change.", "Move the stop closer without revisiting the setup."], 1, "A larger per-unit loss uses more of the same budget.", "For a fixed risk budget, increasing loss per unit means fewer units fit. Costs and contract multipliers must also be considered."],
    ["Which journal entry best supports later review?", ["A note written after the outcome describing only what the chart looks like now.", "Timestamped pre-entry setup and planned risk, followed by actual fills, costs, exit and rule adherence.", "Only the final profit figure.", "A screenshot without the rule or time recorded."], 1, "Preserve what was known before the outcome, then record execution facts.", "A useful log lets you distinguish the original plan from hindsight and compare planned with actual execution."],
    ["A simulated trade follows every rule but exits at its planned loss. What can you conclude?", ["The process was necessarily poor because the result was negative.", "The process may have been followed; one outcome alone does not establish whether the strategy has an edge.", "The strategy is proven profitable over time.", "The stop should always be removed."], 1, "Separate decision quality from the result of one trade.", "A rule-following loss can be a valid outcome. Strategy performance requires a sufficiently broad, fair evaluation."],
    ["You change the entry threshold after every losing trade and then combine all results as if one rule had been used. What is the main problem?", ["The test no longer represents one stable, reviewable rule set; versions and selection choices are hidden.", "It automatically removes all bias.", "It ensures the next run is out-of-sample.", "It changes only the journal's appearance."], 0, "A series of rule changes needs version-by-version records and a fair new test.", "Changing rules after outcomes can overfit. Track versions and do not present the combined history as a single unchanged strategy."]
  ],
  risk: [
    ["A £5,000 account has a chosen 0.5% learning budget (£25). Entry-to-exit loss is £2.00 per unit and estimated costs are £0.25 per unit. What is the largest whole-unit size under this simplified model?", ["12 units", "11 units", "10 units", "9 units"], 1, "Divide £25 by £2.25, then round down.", "£25 ÷ £2.25 is about 11.11. Rounding down gives 11 units, for about £24.75 planned loss before any unmodeled effects."],
    ["A stop trigger is £95, but the market gaps and the next available executable prices are lower. Which statement is safest?", ["The position must exit at exactly £95.", "A stop trigger does not guarantee an exact fill; realized loss can exceed the estimate.", "The broker must cancel the position without loss.", "A stop converts all products into cash-settled trades."], 1, "A trigger condition and an execution price are different things.", "Gaps, liquidity, and order type can produce fills away from the trigger. Stop-limit orders can also fail to fill."],
    ["A futures position uses £1,000 of margin to control £20,000 notional. What does the margin figure tell you?", ["It is the maximum possible loss.", "It is collateral required under applicable rules; it does not cap the possible loss at £1,000.", "The position has no leverage.", "The position cannot be liquidated."], 1, "Margin is not the same thing as notional value or a guaranteed loss limit.", "Futures are leveraged. Losses can exceed the margin deposited, and broker/exchange liquidation rules may apply."],
    ["For the same account risk budget, the stop distance doubles and per-unit costs are unchanged. What should happen to the maximum units under a simple model?", ["They double.", "They stay exactly the same.", "They generally decrease, roughly toward half if the per-unit loss doubles.", "They become unlimited."], 2, "The allowed size is the budget divided by loss per unit.", "A larger stop distance increases loss per unit, so fewer units fit the same risk budget."],
    ["Two contracts move by the same number of ticks, but one has a larger tick value. Which contract has larger cash P&L per contract, ignoring costs?", ["The one with the larger tick value.", "They are always equal because tick counts match.", "The one with the narrower spread, regardless of tick value.", "Neither; tick value applies only to options."], 0, "Translate ticks into currency using the product specification.", "Tick count times tick value gives the cash movement per contract. Specifications differ across products."],
    ["Two individually small positions are highly correlated and can lose together during one market event. What should the risk review include?", ["Only each trade's isolated stop distance.", "Combined exposure and the possibility that both risks occur together.", "A guarantee that correlation will remain constant.", "The gross profit target only."], 1, "Portfolio risk can exceed the sum you intuitively expect if positions move together.", "Review aggregate and correlated exposure, not only each trade in isolation. Correlations can also change under stress."]
  ],
  testing: [
    ["You used 2012–2022 to choose parameters. Which is the fairest use of 2023–2025 data?", ["Tune the parameters until 2023–2025 looks best, then call it untouched out-of-sample.", "Keep it held out for a final evaluation and avoid using it to choose rules.", "Randomly mix its days into the training set, ignoring order.", "Use it only if it confirms the preferred setting."], 1, "An out-of-sample period loses that role once it influences selection.", "A hold-out is most informative when not used to select or tune the model. Financial time series also need chronological care."],
    ["A feature for a Monday decision accidentally uses Tuesday's closing price. Which flaw is present?", ["Survivorship bias only", "Look-ahead bias", "A bid-ask spread", "A proper walk-forward split"], 1, "The feature contains information from after the simulated decision time.", "Look-ahead bias occurs when future information leaks into a past decision."],
    ["A historical equity backtest includes only companies that are still listed today. Which concern is most direct?", ["Survivorship bias", "Stop slippage", "A narrower bid-ask spread", "Forward testing"], 0, "Ask which past assets disappeared from the current list.", "Excluding delisted or failed assets can bias a historical test upward; point-in-time universes help address this."],
    ["A researcher tries 300 parameter combinations and reports only the best-performing one on the same history. What is the main concern?", ["Selection bias and overfitting can make the winner look better by chance.", "The test becomes automatically more reliable because there are many options.", "No concern if the top Sharpe is high.", "Only the chart colors may be biased."], 0, "The number of alternatives tried matters when interpreting the winner.", "Searching many configurations increases the chance of selecting noise. Record trials and evaluate on genuinely unseen data."],
    ["A high-turnover strategy looks profitable before costs but loses after realistic fees and slippage. Which result should guide the assessment?", ["The gross result, because costs are optional.", "The net result under realistic assumptions, while checking that those assumptions fit the product and execution.", "The best month only.", "The in-sample result before slippage."], 1, "Trading costs are part of the strategy's implementation, not decoration.", "A plausible net result matters more than a gross result that ignores frictions. Slippage and fees can vary in live conditions."],
    ["Which process is closest to walk-forward evaluation?", ["Fit on past window A, evaluate on the next unseen window B, move forward, repeat without using future data to set past decisions.", "Randomize all timestamps and select the best period.", "Fit on the full history, then report that same history as a future test.", "Retune on every test segment until all segments are profitable."], 0, "The sequence follows time forward; each next segment was unseen when its rules were set.", "Walk-forward methods move training and evaluation windows through time. They still require care: frequent retuning can overfit too."]
  ],
  journal: [
    ["Which pair of notes best separates the original decision from hindsight?", ["Pre-entry setup and planned risk recorded before entry; actual fill and outcome recorded afterward.", "Only a final screenshot after price has moved.", "A retrospective guess of what the signal must have been.", "A profit figure with no timestamp."], 0, "Capture the plan before the result exists, then compare it with what actually happened.", "Time-stamped pre-entry and post-entry records make review less vulnerable to hindsight."],
    ["A trade loses money but follows the written entry, size and exit rules. What does the journal support?", ["It proves the strategy is bad.", "It shows the outcome was negative and the recorded process followed the rules; more evidence is needed to assess performance.", "It proves the next trade will win.", "It means the entry should be rewritten retroactively."], 1, "Keep outcome and process adherence as separate fields.", "One result does not determine whether the decision process was sound or whether a strategy has positive expectancy."],
    ["A single large win follows an undocumented, improvised entry. What is the most useful review?", ["Call the system validated because it made money.", "Record the rule deviation and avoid treating one outcome as proof of a repeatable edge.", "Delete the entry because the result was positive.", "Increase the next position to the same size."], 1, "A favorable outcome can still come from a poor or unrepeatable process.", "Record rule adherence regardless of whether the outcome was a win or loss; one trade cannot validate a strategy."],
    ["You decide not to trade because a pre-written spread filter is triggered. Should the journal include this?", ["No; only filled orders provide information.", "Yes; recording skipped setups can help evaluate whether the no-trade rule behaved as intended.", "Only if the market later moves in your favor.", "No; filters should be changed without records."], 1, "A no-trade decision is still an application of the plan.", "Logging skipped setups makes it possible to review filters consistently rather than only studying completed trades."],
    ["The planned entry and exit were correct, but the actual fill was worse and fees were higher than expected. What should be logged?", ["Only the planned prices, to keep the record clean.", "Both planned and actual fills plus the observed costs.", "The best possible fill from the chart.", "Nothing until the position is profitable."], 1, "A learning log should preserve implementation differences.", "Actual fills and costs help distinguish signal quality from execution and model assumptions."],
    ["This page's journal stores entries using browser local storage. What should a user expect?", ["Entries automatically sync to every device and are uploaded to the site owner.", "Entries stay in that browser profile unless separately exported; clearing browser data may remove them.", "Entries are stored permanently on a trading exchange.", "Entries are encrypted by a broker."], 1, "Local browser storage is not a cloud backup.", "The journal feature stores data locally in that browser. Export a backup if needed and avoid entering sensitive information."]
  ],
  "next-level": [
    ["A model is trained on 2018–2022 and evaluated on 2023–2024. After seeing weak 2023–2024 results, the researcher changes parameters and reports that period again as the final test. What changed?", ["The period is no longer an untouched hold-out; it influenced model selection.", "The period became more independent.", "The test is automatically walk-forward.", "Only the sample size changed."], 0, "A period's role depends on whether its results affected later choices.", "Once the hold-out influences tuning, it is no longer an independent final check. A new unseen period or more careful procedure is needed."],
    ["A backtest chooses today's index members and applies them to a decade of past data. What is the key risk?", ["Survivorship/look-ahead from using a current universe rather than point-in-time membership.", "A guaranteed under-estimate of performance.", "Only a missing stop order.", "No issue if the index exists today."], 0, "Ask whether those assets were known constituents at each historical date.", "Using a present-day universe in the past can exclude former members and include later additions, creating bias."],
    ["A walk-forward process refits every week on the most recent data. What is still true?", ["It cannot overfit because it moves forward.", "It may still overfit through frequent retuning and repeated choices; frequency and rules need justification.", "Every weekly window is independent.", "All costs are automatically modeled."], 1, "Walk-forward testing helps with chronology but does not remove every research choice.", "Walk-forward methods can reduce some forms of overfitting, but frequent optimization and model selection still need scrutiny."],
    ["One parameter setting is exceptional; nearby settings collapse, and small changes to start date reverse the result. What does that suggest?", ["Robustness across reasonable assumptions is weak; the result may be fragile.", "The strategy is certain to work because it has one peak.", "The sample is irrelevant.", "A higher leverage setting would fix the evidence."], 0, "A stable neighborhood is more informative than a single optimized point.", "Sharp peaks can indicate sensitivity to noise or assumptions. Robustness checks do not prove future success but can reveal fragility."],
    ["A backtest and paper run differ because the backtest assumes immediate fills and ignores market impact. What is the best next step?", ["Treat the backtest as exact and ignore the difference.", "Inspect and improve fill, latency, cost and market-impact assumptions; compare again cautiously.", "Increase size until paper results match.", "Remove the paper results from the record."], 1, "Compare the execution model with actual observed behavior.", "Reality-model assumptions can explain differences. Backtest fills and live/paper execution are not guaranteed to match."],
    ["You tested many strategy ideas but kept notes only on the winner. Which information is missing for judging selection bias?", ["How many alternatives were tried and how they were selected.", "The website's color scheme.", "Only the winner's initial capital.", "The current date."], 0, "The search process matters, not only the selected result.", "The number and nature of trials help assess whether the best result may have been selected by chance. Keep a research log."]
  ]
};

const quizStyles = document.createElement('link'); quizStyles.rel = 'stylesheet'; quizStyles.href = 'quiz.css?v=2'; document.head.append(quizStyles);
document.addEventListener('DOMContentLoaded', () => {
  const slug = location.pathname.split('/').pop().replace(/\.html?$/i, '');
  const questions = quizzes[slug];
  const main = document.querySelector('main');
  if (!questions || !main) return;
  const section = document.createElement('section');
  section.className = 'quiz'; section.id = 'mastery-check'; section.tabIndex = -1;
  section.setAttribute('aria-labelledby', 'quiz-title');
  section.innerHTML = '<div class="quiz-header"><div><div class="eyebrow">Lesson mastery check</div><h2 id="quiz-title">Hard questions. A perfect pass.</h2><p class="quiz-rules">Pass score: 100%. Each answer shows why it is right or wrong. Retry as often as you need; after two misses, you can review the explanation and mark the concept mastered. No timer.</p></div><div class="quiz-count" aria-live="polite"></div></div><div class="quiz-progress" aria-hidden="true"><span></span></div><div class="quiz-body"></div>';
  main.append(section);
  const count = section.querySelector('.quiz-count'), bar = section.querySelector('.quiz-progress span'), body = section.querySelector('.quiz-body');
  let index = 0, mastered = 0, attempts = 0;
  function updateProgress() { count.textContent = `${mastered} / ${questions.length} mastered`; bar.style.width = `${mastered / questions.length * 100}%`; }
  function finishOne() {
    mastered++; index++; attempts = 0; updateProgress();
    if (index >= questions.length) {
      body.innerHTML = `<div class="quiz-pass"><div class="eyebrow">Passed · 100%</div><strong>${questions.length}/${questions.length}</strong><h3>Lesson mastered</h3><p>You reached a perfect score. Revisit any explanation or try the lesson again.</p><button class="quiz-restart" type="button">Retry the test</button></div>`;
      body.querySelector('.quiz-restart').addEventListener('click', () => { index = 0; mastered = 0; attempts = 0; updateProgress(); render(); section.focus(); });
      return;
    }
    render();
  }
  function render() {
    const [question, options, answer, hint, explanation] = questions[index];
    body.replaceChildren();
    const title = document.createElement('p'); title.className = 'quiz-question'; title.textContent = `${index + 1}. ${question}`; body.append(title);
    const opts = document.createElement('div'); opts.className = 'quiz-options'; opts.setAttribute('role', 'group'); opts.setAttribute('aria-label', `Question ${index + 1} answers`); body.append(opts);
    const feedback = document.createElement('div'); feedback.className = 'quiz-feedback'; feedback.hidden = true; feedback.setAttribute('aria-live', 'polite'); body.append(feedback);
    const actions = document.createElement('div'); actions.className = 'quiz-actions'; body.append(actions);
    const buttons = options.map((option, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-option';
      b.textContent = `${String.fromCharCode(65+i)}. ${option}`;
      b.addEventListener('click', () => {
        if (b.disabled) return;
        feedback.hidden = false;
        feedback.replaceChildren();
        actions.replaceChildren();
        const title = document.createElement('strong');
        title.className = 'quiz-feedback-title';
        const reason = document.createElement('p');
        if (i === answer) {
          feedback.className = 'quiz-feedback correct';
          title.textContent = 'Well done!';
          reason.textContent = explanation;
          buttons.forEach(x => x.disabled = true);
          feedback.append(title, reason);
          const next = document.createElement('button');
          next.type = 'button';
          next.textContent = 'Well done';
          next.setAttribute('aria-label', index === questions.length - 1 ? 'Well done. See my result.' : 'Well done. Continue to the next question.');
          next.addEventListener('click', finishOne);
          actions.append(next);
        } else {
          attempts++;
          feedback.className = 'quiz-feedback wrong';
          title.textContent = 'Wrong, try again.';
          reason.textContent = `${attempts === 1 ? `Hint: ${hint} ` : ''}The correct answer is ${String.fromCharCode(65+answer)}. ${explanation}`;
          feedback.append(title, reason);
          const retry = document.createElement('button');
          retry.type = 'button';
          retry.className = 'quiz-retry';
          retry.textContent = 'I am dumb';
          retry.setAttribute('aria-label', 'Try this question again.');
          retry.addEventListener('click', () => {
            feedback.hidden = true;
            actions.replaceChildren();
            const available = buttons.find(x => !x.disabled);
            if (available) available.focus();
          });
          actions.append(retry);
          if (attempts >= 2) {
            const masteredBtn = document.createElement('button');
            masteredBtn.type = 'button';
            masteredBtn.className = 'quiz-master';
            masteredBtn.textContent = 'I understand — count as mastered';
            masteredBtn.addEventListener('click', finishOne);
            actions.append(masteredBtn);
          }
        }
      });
      opts.append(b);
      return b;
    });
    updateProgress();
  }
  updateProgress(); render();
});
