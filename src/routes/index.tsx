import { useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";

const replayUrl = "https://nikkuisgoodboy-webhands-report.static.hf.space/#replay";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WebHands — Teaching gpt-oss-20b to use a browser through text" },
      {
        name: "description",
        content:
          "A research writeup on WebHands: browser-task results, new workflow limits, benchmark measurements, and instructions to reproduce the evaluation.",
      },
      {
        property: "og:title",
        content: "WebHands — Teaching gpt-oss-20b to use a browser through text",
      },
      {
        property: "og:description",
        content:
          "On 73 simulated banking and email tasks, WebHands completed 86.30%. On 80 new care-booking and supply-management tasks, step 380 completed 0 of 160 episodes.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="artifact-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight aria-hidden="true" size={14} />
    </a>
  );
}

function CopyControl({
  copied,
  label,
  onCopy,
}: {
  copied: boolean;
  label: string;
  onCopy: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="copy-control"
      onClick={onCopy}
      aria-label={`Copy ${label}`}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </Button>
  );
}

function Index() {
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");

  const copyCode = async (block: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedBlock(block);
      setCopyStatus(`${block} copied to clipboard.`);
      window.setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      setCopiedBlock(null);
      setCopyStatus("Copy unavailable. Select the command text to copy it.");
    }
  };

  const evaluationCommand = String.raw`git clone --branch work https://github.com/imthegoodboy/halo.git webhands-halo
cd webhands-halo
git checkout --detach ad81cfaeaa131474f66ede5c818cc77000d43fc7
unset VLLM_SERVER_URL WEBHANDS_KEEP_VLLM

for seed in 0 1 2
do
  WEBHANDS_WORK="$(mktemp -d)" \
    WEBHANDS_MODEL_REVISION=6cee5e81ee83917806bbde320786a8fb61efebee \
    bash competition/webhands/eval/judge_eval.sh --model openai/gpt-oss-20b --seed "$seed"

  WEBHANDS_WORK="$(mktemp -d)" \
    WEBHANDS_MODEL_REVISION=b7241c08426c0953e532ac9facaec6a2010fd50d \
    bash competition/webhands/eval/judge_eval.sh --model nikkuisgoodboy/webhands-gptoss-20b --seed "$seed"
done`;

  const trainingCommand = String.raw`PYTHONPATH=. python scripts/training/sft.py \
  competition/webhands/configs/gptoss-20b-webhands-lora.yaml \
  --report_to=none --resume_from_checkpoint=true`;

  return (
    <div className="publication-page">
      <header className="publication-header">
        <div className="publication-header-inner">
          <a className="wordmark" href="#top" aria-label="WebHands, back to top">
            <span className="wordmark-mark" aria-hidden="true">
              W
            </span>
            <span>
              WebHands <span className="wordmark-note">/ research writeup</span>
            </span>
          </a>
          <nav className="section-nav" aria-label="Page sections">
            <a href="#results">Results</a>
            <a href="#new-workflows">New workflows</a>
            <a href="#reproduce">Reproduce</a>
            <a href="#platforms-used">Platforms used</a>
          </nav>
        </div>
      </header>

      <main id="top" className="publication-frame">
        <section className="opening-section" aria-labelledby="page-title">
          <div className="opening-copy">
            <p className="eyebrow">
              White Circle Halo Competition <span>·</span> GPT-OSS post-training track (
              <code>ft-gpt-oss</code>)
            </p>
            <h1 id="page-title">WebHands</h1>
            <p className="opening-subtitle">Teaching gpt-oss-20b to use a browser through text</p>
            <p className="team-lead">Team lead: @imthegoodboy</p>
            <div className="opening-actions">
              <Button asChild size="lg" className="replay-button">
                <a href={replayUrl} target="_blank" rel="noreferrer">
                  Explore 73 task replays
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
              <span className="replay-note">
                Recorded browser runs <span aria-hidden="true">↗</span>
              </span>
            </div>
          </div>

          <div className="opening-findings" aria-label="Headline findings">
            <article className="opening-finding">
              <p className="finding-label">73 simulated banking and email tasks</p>
              <p className="finding-number">86.30%</p>
              <p className="finding-detail">
                WebHands completed the tasks, up from <strong>60.27%</strong> for stock gpt-oss-20b.
              </p>
            </article>
            <article className="opening-finding">
              <p className="finding-label">80 new care-booking and supply-management tasks</p>
              <p className="finding-number">
                0 <span>of 160</span>
              </p>
              <p className="finding-detail">
                The selected checkpoint completed no episodes across two seeds.
              </p>
            </article>
          </div>

          <p className="opening-caveat">
            The evaluations ask different questions: one measures learning a family of browser
            tasks; the other shows how much work remains when workflows change.
          </p>
          <div className="opening-artifacts" aria-label="Project artifacts">
            <ExternalLink href="https://huggingface.co/nikkuisgoodboy/webhands-gptoss-20b">
              Get the model and adapter
            </ExternalLink>
            <ExternalLink href="https://huggingface.co/datasets/nikkuisgoodboy/webhands-phase1">
              Get the dataset
            </ExternalLink>
            <ExternalLink href="https://github.com/imthegoodboy/halo/tree/work/competition/webhands">
              Read the code
            </ExternalLink>
          </div>
          <a
            className="down-cue"
            href="#what-the-model-sees"
            aria-label="Continue to What the model sees"
          >
            <ArrowDown aria-hidden="true" />
          </a>
        </section>

        <section className="article-section" id="what-the-model-sees">
          <div className="prose">
            <p className="section-index">01 / Method</p>
            <h2>What the model sees</h2>
            <p>
              To pay a bill or find an appointment, the model receives the user’s goal, the URL, its
              action history and a text representation of the page’s accessibility tree. The tree
              identifies controls such as buttons, fields and links. The model chooses one
              BrowserGym-style action. The browser executes it and returns the next page. We trained
              for the whole task because a plausible click can still leave a bill unpaid or a
              question unanswered.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/tree/work/competition/webhands">
                Agent and evaluation code
              </ExternalLink>
            </p>
          </div>

          <div className="prose subsection-heading">
            <h3>A recorded partial bill payment</h3>
            <p>
              In PayWise, our simulated banking site, the two models began this task with the same
              four action types. After that, the stock model continued interacting with the form and
              eventually reported the task infeasible. Step 380 sent a final message on its fifth
              action and the simulator recorded a successful payment. The task ID in the replay
              viewer is <code className="inline-code">pw_pay_bill_partial-test-2c648d8686</code>.
            </p>
          </div>
          <div className="wide-block">
            <div
              className="table-scroll"
              role="region"
              aria-label="Bill payment action comparison"
              tabIndex={0}
            >
              <table className="research-table action-table">
                <caption className="sr-only">
                  Recorded action sequences and outcomes for a partial bill payment
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    <th scope="col">Recorded actions in order</th>
                    <th scope="col">Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Stock gpt-oss-20b</th>
                    <td>
                      <code>
                        click → click → fill → click → click → click → fill → click → click →
                        report_infeasible
                      </code>
                    </td>
                    <td>
                      <span className="outcome outcome-failed">Failed</span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">WebHands, step 380</th>
                    <td>
                      <code>click → click → fill → click → send_msg_to_user</code>
                    </td>
                    <td>
                      <span className="outcome outcome-passed">Passed</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p className="wide-note">
            The viewer pairs both models on each of the 73 practice tasks. Select task ID{" "}
            <code className="inline-code">pw_pay_bill_partial-test-2c648d8686</code> to inspect this
            recording. <ExternalLink href={replayUrl}>Open the replay viewer</ExternalLink>
          </p>
        </section>

        <section className="article-section">
          <div className="prose">
            <p className="section-index">02 / Training</p>
            <h2>Training</h2>
            <p>
              We used Halo for supervised fine-tuning with LoRA on one NVIDIA H200. The training
              split contained <strong>12,146 rows</strong>. Of these, 11,254 were judge-checked
              browser steps covering 295 websites, and 892 were general-skill examples included to
              help retain instruction following, math and tool use. A separate validation split held
              381 rows, grouped by trajectory.{" "}
              <ExternalLink href="https://huggingface.co/datasets/nikkuisgoodboy/webhands-phase1">
                Dataset card and split details
              </ExternalLink>
            </p>
            <p>
              We converted WebChain v2, Mind2Web training demonstrations, Go-Browse runs and our own
              PayWise and QuickMail episodes to the same page format. A DeepSeek teacher wrote short
              explanations for recorded actions and GLM judges checked the browser labels. Earlier
              practice-content judging also used MiMo. Rejected steps could remain in a trajectory’s
              history, but supplied no training target. For the general-skill rows, gpt-oss-20b
              produced the answers.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/tree/work/competition/webhands">
                Data generation code
              </ExternalLink>{" "}
              <span aria-hidden="true">·</span>{" "}
              <ExternalLink href="https://huggingface.co/datasets/nikkuisgoodboy/webhands-phase1/blob/main/NOTICE.md">
                Dataset provenance
              </ExternalLink>
            </p>
            <p>
              The LoRA adapters targeted attention and grouped expert projections, with rank 32,
              alpha 64 and dropout 0.05. We kept the pretrained attention sinks active and the
              expert router frozen. We used an 8,192-token limit, 32 gradient accumulation steps, a
              peak learning rate of 0.0001, cosine decay and training seed 42. Step 380 corresponds
              to about one epoch and is the released checkpoint. Both the merged model and its
              native adapter are public.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/configs/gptoss-20b-webhands-lora.yaml">
                Halo training recipe
              </ExternalLink>{" "}
              <span aria-hidden="true">·</span>{" "}
              <ExternalLink href="https://huggingface.co/nikkuisgoodboy/webhands-gptoss-20b">
                Model and adapter
              </ExternalLink>
            </p>
          </div>
        </section>

        <section className="article-section" id="results">
          <div className="prose">
            <p className="section-index">03 / Evaluation</p>
            <h2>Results</h2>
            <p>
              We evaluated stock and step 380 in the same H200 job at seeds 0, 1 and 2. Each seed
              covered 73 practice tasks, 300 Mind2Web steps per split and 375 MiniWoB++ episodes.
              The two general benchmarks used 250 questions each per seed. Values are percentages
              averaged over seeds, except the environment-error rate, which pools errors across
              policy steps.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/phase1-same-job-evidence.json">
                Three-seed measurements
              </ExternalLink>
            </p>
          </div>

          <figure className="wide-block practice-chart" aria-labelledby="practice-chart-title">
            <figcaption id="practice-chart-title" className="chart-heading">
              <span>Practice-site completion</span>
              <span className="chart-unit">Full-task success · 0–100%</span>
            </figcaption>
            <div className="chart-legend" aria-label="Chart legend">
              <span>
                <i className="legend-swatch legend-stock" aria-hidden="true" /> Stock gpt-oss-20b
              </span>
              <span>
                <i className="legend-swatch legend-webhands" aria-hidden="true" /> WebHands, step
                380
              </span>
            </div>
            <div className="axis-labels" aria-hidden="true">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
            <div className="chart-groups">
              <div className="chart-group">
                <div className="chart-group-title">
                  <strong>Simulated practice sites</strong>
                  <span>73 tasks</span>
                </div>
                <div className="chart-row">
                  <span className="bar-series">Stock</span>
                  <div className="bar-track">
                    <span className="bar-fill bar-fill-stock" style={{ width: "60.27%" }} />
                  </div>
                  <strong className="bar-value">60.27%</strong>
                </div>
                <div className="chart-row">
                  <span className="bar-series">WebHands</span>
                  <div className="bar-track">
                    <span className="bar-fill bar-fill-webhands" style={{ width: "86.30%" }} />
                  </div>
                  <strong className="bar-value">86.30%</strong>
                </div>
              </div>
              <div className="chart-group">
                <div className="chart-group-title">
                  <strong>Held-out practice tasks</strong>
                  <span>12 tasks · included in the 73</span>
                </div>
                <div className="chart-row">
                  <span className="bar-series">Stock</span>
                  <div className="bar-track">
                    <span className="bar-fill bar-fill-stock" style={{ width: "44.47%" }} />
                  </div>
                  <strong className="bar-value">44.47%</strong>
                </div>
                <div className="chart-row">
                  <span className="bar-series">WebHands</span>
                  <div className="bar-track">
                    <span className="bar-fill bar-fill-webhands" style={{ width: "94.47%" }} />
                  </div>
                  <strong className="bar-value">94.47%</strong>
                </div>
              </div>
            </div>
          </figure>

          <div className="wide-block">
            <div
              className="table-scroll"
              role="region"
              aria-label="Ten benchmark results"
              tabIndex={0}
            >
              <table className="research-table benchmark-table">
                <caption className="sr-only">
                  Complete ten-metric benchmark comparison for stock gpt-oss-20b and WebHands step
                  380
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Metric</th>
                    <th scope="col">Stock gpt-oss-20b</th>
                    <th scope="col">WebHands, step 380</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Simulated practice-site full-task completion</th>
                    <td>60.27%</td>
                    <td>86.30%</td>
                  </tr>
                  <tr>
                    <th scope="row">Held-out practice tasks, 12 tasks from two workflows</th>
                    <td>44.47%</td>
                    <td>94.47%</td>
                  </tr>
                  <tr>
                    <th scope="row">Mind2Web next-step success, cross-task</th>
                    <td>16.00%</td>
                    <td>35.67%</td>
                  </tr>
                  <tr>
                    <th scope="row">Mind2Web next-step success, cross-website</th>
                    <td>15.67%</td>
                    <td>30.37%</td>
                  </tr>
                  <tr>
                    <th scope="row">Mind2Web next-step success, cross-domain</th>
                    <td>22.23%</td>
                    <td>42.03%</td>
                  </tr>
                  <tr>
                    <th scope="row">MiniWoB++ task completion</th>
                    <td>34.57%</td>
                    <td>34.77%</td>
                  </tr>
                  <tr>
                    <th scope="row">No valid action after retry, lower is better</th>
                    <td>0.53%</td>
                    <td>0.05%</td>
                  </tr>
                  <tr>
                    <th scope="row">
                      MiniWoB++ environment errors per policy step, lower is better
                    </th>
                    <td>5.37%</td>
                    <td>13.93%</td>
                  </tr>
                  <tr>
                    <th scope="row">GSM8K test accuracy</th>
                    <td>96.00%</td>
                    <td>95.33%</td>
                  </tr>
                  <tr>
                    <th scope="row">MMLU-Pro test accuracy</th>
                    <td>71.47%</td>
                    <td>70.40%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="prose after-table">
            <p>
              The 12 held-out practice tasks are part of the 73 and repeat across seeds. Mind2Web
              supplies the correct prior actions and scores the next action. MiniWoB++ measures
              complete episodes. There, completion moved only 0.20 percentage points, and the
              environment rejected a larger share of WebHands’ actions. The gains on the practice
              sites came with small declines on both general benchmarks.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/eval/README.md">
                Benchmark definitions and settings
              </ExternalLink>
            </p>
          </div>
        </section>

        <section className="article-section" id="new-workflows">
          <div className="prose">
            <p className="section-index">04 / Generalization</p>
            <h2>New workflows</h2>
            <p>
              We tested two later simulations, CareBook and MedMart, on 80 tasks at seeds 3 and 7.
              The scorer checked both the requested change and the exact final report. Stock
              completed 1/160 episodes. Step 380 and a later step-765 candidate each completed
              0/160. Step 765 also made one unintended write in 16 reliability episodes. We kept
              step 380.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/evaluation-results.json">
                Checkpoint comparison
              </ExternalLink>
            </p>
            <h3>Where did step 380 fail?</h3>
            <p>
              In 89/160 episodes, every check except the final report passed. In the other 71, the
              model also missed a workflow requirement, such as selecting a required form option. We
              then allowed a second call to select one visible result line for the final reply while
              leaving browser actions and weights unchanged. In that matched run, the original
              policy scored 0/160 for both models. With line selection, stock completed 56/160 and
              step 380 completed 40/160. On a freshly frozen set the same option yielded 23/56 and
              10/56, respectively. These are follow-up measurements. The headline scores use the
              original policy.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/research/browser-reporting.json">
                Reporting experiments
              </ExternalLink>
            </p>
            <p>
              A second follow-up tested joining result lines by record identifier for two-visit
              itineraries. Step 380 went from 0/40 to 37/40 on the previously examined itinerary
              tasks. On 32 fresh worlds at two seeds, it completed 19/64 with either reporting rule.
              Changing how the model reported a result fixed a specific failure on familiar
              examples. The fresh worlds showed no completion gain.{" "}
              <ExternalLink href="https://huggingface.co/spaces/nikkuisgoodboy/webhands-report">
                Recorded studies and counts
              </ExternalLink>
            </p>
            <h3>Read-only tasks on public websites</h3>
            <p>
              We also tested 30 lookups or documentation tasks on three live websites. On Python
              documentation, stock completed 7/10 and step 380 completed 9/10. On IANA the models
              each completed 7/10. On the RFC Editor site they completed 10/10 and 9/10
              respectively. Across the 30 tasks, three changed from failure to success and two from
              success to failure. This small test covers read-only browsing.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/research/paired-outcomes.json">
                Paired task outcomes
              </ExternalLink>
            </p>
            <h3>Missing labels, spoken-style goals and general skills</h3>
            <p>
              We replayed all 438 practice episodes to inspect two features of the task set. On 15
              simulated tasks with missing page labels, stock completed 26/45 episodes and step 380
              completed 38/45. On 15 tasks with written goals phrased the way someone might speak,
              they completed 35/45 and 40/45. Each task ran at three seeds. These groups contain
              different tasks, so the counts cannot isolate the effect of missing labels or wording.
              All the agents in this evaluation were models.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/research/paired-outcomes.json">
                Paired task outcomes
              </ExternalLink>
            </p>
            <p>
              We also tested reasoning effort on 192 fixed prompts, split equally across four
              benchmarks. Each cell below shows correct answers out of 48. On strict instruction
              following, step 380 gained four answers over stock at low effort and lost four at
              medium effort. At medium effort, 15 step-380 answers and nine stock answers reached
              the 4,096-token cap on that subset.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/evaluation-results.json">
                Supplemental measurements
              </ExternalLink>
            </p>
          </div>
          <div className="wide-block">
            <div
              className="table-scroll"
              role="region"
              aria-label="Reasoning effort results"
              tabIndex={0}
            >
              <table className="research-table effort-table">
                <caption className="sr-only">
                  Correct answers out of 48 by test subset and reasoning effort
                </caption>
                <thead>
                  <tr>
                    <th scope="col" rowSpan={2}>
                      Test subset
                    </th>
                    <th scope="colgroup" colSpan={2}>
                      Low effort
                    </th>
                    <th scope="colgroup" colSpan={2}>
                      Medium effort
                    </th>
                  </tr>
                  <tr>
                    <th scope="col">Stock</th>
                    <th scope="col">Step 380</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Step 380</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">IFEval strict instruction following</th>
                    <td>31</td>
                    <td>35</td>
                    <td>33</td>
                    <td>29</td>
                  </tr>
                  <tr>
                    <th scope="row">BFCL v4 single Python function call</th>
                    <td>41</td>
                    <td>42</td>
                    <td>41</td>
                    <td>40</td>
                  </tr>
                  <tr>
                    <th scope="row">GSM8K</th>
                    <td>46</td>
                    <td>46</td>
                    <td>47</td>
                    <td>46</td>
                  </tr>
                  <tr>
                    <th scope="row">MMLU-Pro math</th>
                    <td>39</td>
                    <td>41</td>
                    <td>42</td>
                    <td>41</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="prose after-table">
            <h3>What the reward experiment changed</h3>
            <p>
              For a separate offline GRPO study, we trained a fresh supervised parent and compared
              two reward rules across 95 groups of four candidate actions. One rule rewarded task
              recovery with a small cost per step. The other also subtracted 0.25 for a White Circle
              policy flag. The extra penalty changed two of 380 training rewards. On 48 matched
              development worlds, the supervised parent solved 15 tasks, the task-only reward model
              solved four, and the model with the White Circle penalty solved nine. Both scored
              below their shared parent. The released step-380 model comes from the original
              supervised run. The public study includes the design, code and checksums. Its frozen
              input archive is private.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/research/offline-grpo/README.md">
                Offline GRPO study
              </ExternalLink>
            </p>
          </div>
        </section>

        <section className="article-section" id="reproduce">
          <div className="prose">
            <p className="section-index">05 / Reproduction</p>
            <h2>Reproduce</h2>
            <p>
              For the reported evaluation, use one H200 with{" "}
              <code className="inline-code">public.ecr.aws/whitecircle/halo:vllm-0.32.0-1.3.0</code>
              . Start with port 8000 free. This Bash block checks out the measured code, then runs
              both pinned model revisions at all three seeds with fresh output directories. The six
              recorded evaluator invocations took 77 minutes 14 seconds combined.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/eval/judge_eval.sh">
                Evaluation wrapper
              </ExternalLink>{" "}
              <span aria-hidden="true">·</span>{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/phase1-same-job-evidence.json">
                Run records
              </ExternalLink>
            </p>
          </div>
          <div className="code-block wide-block">
            <div className="code-toolbar">
              <span>Evaluation · Bash</span>
              <CopyControl
                copied={copiedBlock === "evaluation"}
                label="evaluation commands"
                onCopy={() => void copyCode("evaluation", evaluationCommand)}
              />
            </div>
            <pre>
              <code>{evaluationCommand}</code>
            </pre>
          </div>
          <div className="prose">
            <p>
              For training, use the same repository checkout on one H200 with the Halo 1.3.0 Hopper
              training image and an empty configured output directory. The recipe uses seed 42,
              saves every 190 steps, and the selected model is checkpoint 380. The evaluated dataset
              revision is{" "}
              <code className="inline-code">c46415f06c1557a708bff0f28ed55f4738465208</code>.{" "}
              <ExternalLink href="https://huggingface.co/datasets/nikkuisgoodboy/webhands-phase1/tree/c46415f06c1557a708bff0f28ed55f4738465208">
                Pinned dataset
              </ExternalLink>{" "}
              <span aria-hidden="true">·</span>{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/configs/gptoss-20b-webhands-lora.yaml">
                Training recipe
              </ExternalLink>
            </p>
          </div>
          <div className="code-block wide-block">
            <div className="code-toolbar">
              <span>Training · Bash</span>
              <CopyControl
                copied={copiedBlock === "training"}
                label="training command"
                onCopy={() => void copyCode("training", trainingCommand)}
              />
            </div>
            <pre>
              <code>{trainingCommand}</code>
            </pre>
          </div>
          <div className="prose">
            <p>
              For the organizers’ shorter practice-only check, section 2 of the manifest supplies
              the checksum-pinned command. Two runs each on the base and submission checkouts took{" "}
              <strong>12 minutes 5 seconds total</strong> with credentials disabled. Sampling
              produced different values on repetition. The ten headline results above come from the
              full six-run evaluation.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/submission.yaml">
                Submission manifest
              </ExternalLink>{" "}
              <span aria-hidden="true">·</span>{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/research/practice-reproduction.json">
                Practice reproduction timings
              </ExternalLink>
            </p>
          </div>
          <p className="copy-live-region" aria-live="polite">
            {copyStatus}
          </p>
        </section>

        <section className="article-section">
          <div className="prose">
            <p className="section-index">06 / Credits</p>
            <h2>Third-party materials</h2>
          </div>
          <div className="wide-block">
            <div
              className="table-scroll"
              role="region"
              aria-label="Third-party materials"
              tabIndex={0}
            >
              <table className="research-table materials-table">
                <caption className="sr-only">
                  Third-party model, data, judging and evaluation materials
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Material</th>
                    <th scope="col">Version and use</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Model and training framework</th>
                    <td>
                      OpenAI gpt-oss-20b, stock revision{" "}
                      <code>6cee5e81ee83917806bbde320786a8fb61efebee</code>. White Circle Halo
                      competition base <code>b33183caa566f75af85d7d9d71b53f28ac91bd47</code>. The
                      released model follows the base model’s Apache-2.0 license.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Browser demonstrations</th>
                    <td>
                      WebChain v2 (<code>59ab57fea3</code>), Mind2Web train (<code>17ece8eb89</code>
                      ), Go-Browse raw (<code>1b7905646b</code>) and our simulated PayWise and
                      QuickMail tasks.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">General-skill prompts</th>
                    <td>
                      Tulu 3 Personas IF (<code>fe0c7d350c</code>), Nemotron Instruction-Following
                      Chat v1 (<code>83dcd3aded</code>), When2Call (<code>0582f7749d</code>), GSM8K
                      train (<code>740312add8</code>) and Glaive Function Calling v2 (
                      <code>e7f4b64560</code>). The dataset card lists the full revisions and each
                      source license.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Generation and judging</th>
                    <td>
                      Baseten served DeepSeek-V4.1-Flash-1017 and its Fast variant, and GLM-5.2,
                      GLM-5.2-Fast, GLM-5.3, GLM-5.3-Flash and GLM-5.4 judges. OpenRouter served
                      DeepSeek V4.1 Flash 1017, MiMo-V2.6-Pro and gpt-oss-20b.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Evaluation</th>
                    <td>
                      BrowserGym, MiniWoB++ and the AgentLab task list, Mind2Web test splits, GSM8K
                      test and MMLU-Pro test. The Halo evaluation image uses vLLM 0.32.0 and Harmony
                      formatting.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p className="wide-note">
            <ExternalLink href="https://huggingface.co/datasets/nikkuisgoodboy/webhands-phase1">
              Dataset revisions and licenses
            </ExternalLink>{" "}
            <span aria-hidden="true">·</span>{" "}
            <ExternalLink href="https://huggingface.co/nikkuisgoodboy/webhands-gptoss-20b">
              Model card
            </ExternalLink>{" "}
            <span aria-hidden="true">·</span>{" "}
            <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/webhands/eval/requirements.txt">
              Evaluation dependencies
            </ExternalLink>
          </p>
        </section>

        <section className="article-section" id="platforms-used">
          <div className="prose">
            <p className="section-index">07 / Acknowledgements</p>
            <h2>Platforms used</h2>
          </div>
          <div className="wide-block">
            <div
              className="table-scroll"
              role="region"
              aria-label="Platforms used in WebHands"
              tabIndex={0}
            >
              <table className="research-table platforms-table">
                <caption className="sr-only">Platforms and the work each supported</caption>
                <thead>
                  <tr>
                    <th scope="col">Platform</th>
                    <th scope="col">What it did for WebHands</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Baseten</th>
                    <td>
                      Hosted the DeepSeek teacher and GLM judges for browser labels. In one later
                      labeling batch, 296 calls produced 148 teacher-and-judge labels for a recorded
                      $0.0394.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">OpenRouter</th>
                    <td>
                      Served models for practice-site content generation, early content judging and
                      general-skill answers. The selected training set includes 892 general-skill
                      rows.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">White Circle</th>
                    <td>
                      Provided Halo for training. Its policy service also scored 380 candidate
                      actions and 16 calibration controls for the separate offline RL study, plus
                      635 scored action requests in the development comparison. Identical requests
                      reused cached verdicts.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Hugging Face</th>
                    <td>
                      Hosted the H200 training and evaluation jobs, the public model and dataset,
                      and the Space with 73 paired task replays.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Lovable</th>
                    <td>
                      Hosts this public research writeup and links readers to the recorded replays,
                      code and model.
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">GitHub</th>
                    <td>
                      Hosts the public competition fork, training recipe, evaluation code and score
                      records.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="prose after-table">
            <p>
              Claude Code helped develop the data pipeline and evaluator. Codex helped verify the
              checkpoint and results. Mistral Vibe contributed exploratory data review.{" "}
              <ExternalLink href="https://github.com/imthegoodboy/halo/blob/work/competition/SUBMISSION.md">
                Public submission
              </ExternalLink>
            </p>
          </div>
        </section>

        <footer className="publication-footer">
          <a className="wordmark footer-wordmark" href="#top">
            <span className="wordmark-mark" aria-hidden="true">
              W
            </span>
            <span>
              WebHands <span className="wordmark-note">/ research writeup</span>
            </span>
          </a>
          <a className="back-to-top" href="#top">
            Back to top <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </footer>
      </main>
    </div>
  );
}
