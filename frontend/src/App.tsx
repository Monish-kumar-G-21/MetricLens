import { useEffect, useState, type ReactNode } from 'react'

import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Code2,
  Database,
  FileText,
  FlaskConical,
  Gauge,
  GitBranch,
  LayoutDashboard,
  Layers3,
  Plus,
  Radar,
  RefreshCw,
  ShieldCheck,
  Target,
  Workflow,
  
} from 'lucide-react'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers })
  const raw = await response.text()
  let payload: any = null

  if (raw) {
    try {
      payload = JSON.parse(raw)
    } catch {
      payload = raw
    }
  }

  if (!response.ok) {
    const detail = payload && typeof payload === 'object'
      ? payload.detail || payload.message
      : payload
    throw new Error(String(detail || `API request failed (${response.status})`))
  }

  return payload as T
}

const navigation = [
  {
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'MEASUREMENT',
    items: [
      { label: 'Measurement Studio', icon: Target },
      { label: 'GQM Explorer', icon: Workflow },
      { label: 'Metric Validation', icon: ShieldCheck },
    ],
  },
  {
    label: 'ANALYSIS',
    items: [
      { label: 'Software Analyzer', icon: Code2 },
      { label: 'Empirical Study Lab', icon: FlaskConical },
      { label: 'Results & Statistics', icon: BarChart3 },
      { label: 'Decision Intelligence', icon: BrainCircuit },
    ],
  },
  {
    label: 'WORKSPACE',
    items: [
      { label: 'Repositories', icon: GitBranch },
      { label: 'Reports', icon: FileText },
      { label: 'Documentation', icon: BookOpen },
    ],
  },
]

const workspaces = [
  {
    number: '01',
    title: 'Measurement Studio',
    description: 'Define quality goals, generate GQM plans, and validate metrics.',
    icon: Target,
    color: 'blue',
    features: ['Goal definition', 'GQM generation', 'Metric validation'],
  },
  {
    number: '02',
    title: 'Software Analyzer',
    description: 'Measure code size, complexity, and supported structural attributes.',
    icon: Code2,
    color: 'violet',
    features: ['NLOC analysis', 'Cyclomatic complexity', 'Git snapshots'],
  },
  {
    number: '03',
    title: 'Empirical Study Lab',
    description: 'Plan studies and investigate changes using real measurements.',
    icon: FlaskConical,
    color: 'emerald',
    features: ['Study design', 'Version comparison', 'Statistical tests'],
  },
  {
    number: '04',
    title: 'Quality & Decision Intelligence',
    description: 'Interpret measurements and explore evidence-based quality indicators.',
    icon: BrainCircuit,
    color: 'amber',
    features: ['Quality indicators', 'Decision support', 'Model explanations'],
  },
  {
    number: '05',
    title: 'Reports & Reproducibility',
    description: 'Trace findings to source data, analysis methods, and study configurations.',
    icon: FileText,
    color: 'cyan',
    features: ['Study reports', 'Evidence traceability', 'Reproducible runs'],
  },
]

type BackendStatus = 'checking' | 'online' | 'offline'

type WorkspacePageProps = {
  activePage: string
  onNavigate: (page: string) => void
  backendStatus: BackendStatus
}

type MetricResult = {
  fileName: string
  loc: number
  nloc: number
  comments: number
  complexity: number
  functions: number
}

type StoredAnalysisBundle = {
  analysis: MetricResult
  score: number
  insights: string[]
  breakdown: { criterion: string; impact: number; reason: string }[]
} | null

function readStoredArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

function readLatestAnalysis(): StoredAnalysisBundle {
  try {
    const raw = localStorage.getItem('metriclens-latest-analysis')
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredAnalysisBundle
    if (!parsed || !parsed.analysis || typeof parsed.analysis.loc !== 'number') {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function createLocalId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    // Fall through to a browser-compatible local identifier.
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function WorkspacePage({ activePage, onNavigate, backendStatus }: WorkspacePageProps) {
  const [goal, setGoal] = useState('Improve maintainability of the application')
  const [viewpoint, setViewpoint] = useState('Development team')
  const [purpose, setPurpose] = useState('Evaluate maintainability')
  const [question, setQuestion] = useState('How complex is the source code?')
  const [metricName, setMetricName] = useState('Cyclomatic complexity')
  const [metricUnit, setMetricUnit] = useState('count')
  const [notice, setNotice] = useState('')
  
  const [savedGoals, setSavedGoals] = useState<any[]>([])
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(() => {
  const savedId = localStorage.getItem('metriclens_selected_goal_id')
  return savedId ? Number(savedId) : 3
})
  
  async function loadSavedGoals() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/goals/`)

    if (!response.ok) {
      throw new Error(`Failed to load goals: ${response.status}`)
    }

    const data = await response.json()
    setSavedGoals(data)

    if (data.length > 0) {
      const currentGoal =
        data.find((item: any) => item.id === selectedGoalId) ?? data[0]

      setSelectedGoalId(currentGoal.id)
      setGoal(currentGoal.title ?? '')
      setViewpoint(currentGoal.viewpoint ?? '')
      setPurpose(currentGoal.purpose ?? '')
      setQuestion(currentGoal.question ?? '')
      setMetricName(currentGoal.metric_name ?? '')
      setMetricUnit(currentGoal.metric_unit ?? '')
    }
  } catch (error) {
    console.error('Could not load saved goals:', error)
    setNotice('Could not load saved GQM plans. Check the backend connection.')
  }
}

  const [sourceCode, setSourceCode] = useState('function calculateTotal(items) {\n  let total = 0;\n  for (const item of items) {\n    if (item.active) {\n      total += item.price;\n    } else {\n      total += 0;\n    }\n  }\n  return total;\n}')
  const [analysis, setAnalysis] = useState<MetricResult | null>(
    () => readLatestAnalysis()?.analysis ?? null,
  )
  const [analysisHistory, setAnalysisHistory] = useState<
  {
    id: string
    date: string
    repository: string
    loc: number
    nloc: number
    comments: number
    complexity: number
    functions: number
    score: number
  }[]
>(() => {
  try {
    const saved = localStorage.getItem('metriclens-analysis-history')

    if (!saved) {
      return []
    }

    const history = JSON.parse(saved)

    return history.map(
      (entry: {
        id: string
        date: string
        repository?: string
        loc: number
        nloc: number
        comments?: number
        complexity: number
        functions: number
        score: number
      }) => ({
        ...entry,
        comments: entry.comments ?? 0,
        repository: entry.repository || 'Unassigned analysis',
      }),
    )
  } catch {
    return []
  }
})

  const [studyName, setStudyName] = useState('Refactoring impact study')
  const [beforeValue, setBeforeValue] = useState('12')
  const [afterValue, setAfterValue] = useState('8')
  const [studyMetric, setStudyMetric] = useState('Cyclomatic Complexity')
const [studyDirection, setStudyDirection] = useState('lower')
const [studyHypothesis, setStudyHypothesis] = useState(
  'Refactoring will improve the selected software metric.',
)
const [savedStudies, setSavedStudies] = useState<
  {
    id: string
    name: string
    metric: string
    before: number
    after: number
    change: number | null
    conclusion: string
    date: string
    direction: string
hypothesis: string
  }[]
>(() => {
  try {
    const saved = localStorage.getItem('metriclens-empirical-studies')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
})
  const [repositoryName, setRepositoryName] = useState('')
  
  const [selectedRepository, setSelectedRepository] = useState<string>(() => {
    try {
      return localStorage.getItem('metriclens-selected-repository') || ''
    } catch {
      return ''
    }
  })
  const [repositorySearch, setRepositorySearch] = useState('')
  const [showExtraDocs, setShowExtraDocs] = useState(false)
  const [activeDocTab, setActiveDocTab] = useState('Workflow')
  const [repositories, setRepositories] = useState<string[]>(() => {
  try {
    const saved = localStorage.getItem('metriclens-repositories')
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
})
useEffect(() => {
  try {
    localStorage.setItem(
      'metriclens-repositories',
      JSON.stringify(repositories),
    )
  } catch (error) {
    console.error('Could not save repositories:', error)
  }
}, [repositories])
useEffect(() => {
  try {
    localStorage.setItem('metriclens-selected-repository', selectedRepository)
  } catch (error) {
    console.error('Could not save selected repository:', error)
  }
}, [selectedRepository])
useEffect(() => {
  try {
    localStorage.setItem('metriclens-analysis-history', JSON.stringify(analysisHistory))
  } catch (error) {
    console.error('Could not save analysis history:', error)
  }
}, [analysisHistory])
  const [reportTitle, setReportTitle] = useState('Software Measurement Report')
  const [reportSections, setReportSections] = useState<string[]>(['metadata', 'gqm', 'analysis', 'repositories', 'studies', 'decisions', 'limitations'])
  const [apiReports, setApiReports] = useState<any[]>([])
  const [apiStatistics, setApiStatistics] = useState<any | null>(null)
  const [isSavingReport, setIsSavingReport] = useState(false)
  const [, setValidated] = useState(false)
  const [maintainabilityInsights, setMaintainabilityInsights] = useState<string[]>(
    () => readLatestAnalysis()?.insights ?? [],
  )
  const [maintainabilityScore, setMaintainabilityScore] = useState<number | null>(
    () => readLatestAnalysis()?.score ?? null,
  )
  const [scoreBreakdown, setScoreBreakdown] = useState<
  { criterion: string; impact: number; reason: string }[]
>(() => readLatestAnalysis()?.breakdown ?? [])
  const [validationChecks, setValidationChecks] = useState<boolean[]>([false, false, false, false, false])
const [validationRecorded, setValidationRecorded] = useState(false)

useEffect(() => {
  try {
    if (!analysis) {
      localStorage.removeItem('metriclens-latest-analysis')
      return
    }
    if (maintainabilityScore === null) return
    localStorage.setItem(
      'metriclens-latest-analysis',
      JSON.stringify({
        analysis,
        score: maintainabilityScore,
        insights: maintainabilityInsights,
        breakdown: scoreBreakdown,
      }),
    )
  } catch (error) {
    console.error('Could not save latest analysis:', error)
  }
}, [analysis, maintainabilityScore, maintainabilityInsights, scoreBreakdown])

  async function loadRepositoriesFromApi() {
    try {
      const data = await apiRequest<any[]>('/api/v1/repositories')
      const names = Array.isArray(data)
        ? data.map((item: any) => String(item.name || item.url || '')).filter(Boolean)
        : []
      setRepositories(names)
    } catch (error) {
      console.warn('Could not load repositories from API:', error)
    }
  }

  async function loadAnalysesFromApi() {
    try {
      const data = await apiRequest<any[]>('/api/v1/analyses')
      if (!Array.isArray(data) || data.length === 0) return

      const mapped = data.map((item: any) => ({
        id: String(item.id),
        date: item.created_at ? new Date(item.created_at).toLocaleString() : 'Server analysis',
        repository: item.repository_name || 'Unassigned analysis',
        loc: Number(item.loc ?? 0),
        nloc: Number(item.nloc ?? 0),
        comments: Number(item.comment_lines ?? 0),
        complexity: Number(item.cyclomatic_complexity ?? 0),
        functions: Number(item.functions ?? 0),
        score: Number(item.maintainability_score ?? 0),
      }))
      setAnalysisHistory(mapped)

      const latest = data[0]
      setAnalysis({
        fileName: latest.repository_name || 'Backend source analysis',
        loc: Number(latest.loc ?? 0),
        nloc: Number(latest.nloc ?? 0),
        comments: Number(latest.comment_lines ?? 0),
        complexity: Number(latest.cyclomatic_complexity ?? 0),
        functions: Number(latest.functions ?? 0),
      })
      setMaintainabilityScore(Number(latest.maintainability_score ?? 0))
      setMaintainabilityInsights(Array.isArray(latest.insights) ? latest.insights : [])
      setScoreBreakdown([{
        criterion: 'Backend heuristic estimate',
        impact: Number(latest.maintainability_score ?? 0) - 100,
        reason: 'Server-side heuristic based on estimated branching complexity and source size; it is not a validated industry-standard index.',
      }])
    } catch (error) {
      console.warn('Could not load analyses from API:', error)
    }
  }

  async function loadStudiesFromApi() {
    try {
      const data = await apiRequest<any[]>('/api/v1/studies')
      if (!Array.isArray(data) || data.length === 0) return

      const mapped = data.map((item: any) => ({
        id: String(item.id),
        name: String(item.name || 'Untitled study'),
        metric: String(item.metric || 'Metric'),
        before: Number(item.before ?? 0),
        after: Number(item.after ?? 0),
        change: item.change_percent == null ? null : Number(item.change_percent),
        conclusion: String(item.conclusion || 'No conclusion recorded.'),
        date: item.created_at ? new Date(item.created_at).toLocaleString() : 'Server study',
        direction: String(item.direction || 'lower'),
        hypothesis: String(item.hypothesis || ''),
      }))
      setSavedStudies(mapped)
      localStorage.setItem('metriclens-empirical-studies', JSON.stringify(mapped))
    } catch (error) {
      console.warn('Could not load studies from API:', error)
    }
  }

  async function loadReportsFromApi() {
    try {
      const data = await apiRequest<any[]>('/api/v1/reports')
      setApiReports(Array.isArray(data) ? data : [])
    } catch (error) {
      console.warn('Could not load reports from API:', error)
    }
  }

  async function loadBackendStatisticsFromApi() {
    try {
      const data = await apiRequest<any>('/api/v1/results/statistics')
      setApiStatistics(data)
    } catch (error) {
      console.warn('Could not load results statistics from API:', error)
    }
  }

  useEffect(() => {
    void loadSavedGoals()
    void loadRepositoriesFromApi()
    void loadAnalysesFromApi()
    void loadStudiesFromApi()
    void loadReportsFromApi()
    void loadBackendStatisticsFromApi()
  }, [])

  const panel = 'rounded-xl border border-white/[0.08] bg-[#0e1421] p-5 sm:p-6'
  const field = 'mt-2 w-full rounded-lg border border-white/10 bg-[#090d16] px-3 py-2.5 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-blue-400/50'
  const label = 'block text-xs font-medium text-slate-300'
  const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-40'
  const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.05]'

  async function analyzeSource() {
  const lines = sourceCode.split(/\r?\n/)

  // Total lines, including blank lines
  const loc = sourceCode.trim() ? lines.length : 0

  // Count blank lines
  const blankLines = lines.filter(
    (line) => line.trim().length === 0,
  ).length

  // Identify common comment lines
  const commentPattern =
    /^\s*(\/\/|\/\*|\*\/|\*|#|<!--|--)/

  const commentLines = lines.filter(
    (line) => line.trim().length > 0 && commentPattern.test(line),
  ).length

  // Non-blank, non-comment lines
  const nloc = lines.filter(
    (line) =>
      line.trim().length > 0 && !commentPattern.test(line),
  ).length

  // Remove comments and quoted strings before structural pattern matching so
  // words such as `if` inside prose do not inflate the complexity estimate.
  const structuralCode = sourceCode
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g, '""')
    .replace(/(^|[^:])\/\/.*$/gm, '$1 ')
    .replace(/^\s*#.*$/gm, ' ')

  // Estimate cyclomatic complexity using common decision operators. Each
  // detected branch/short-circuit/ternary adds one to the base value of one.
  const decisionPattern =
    /\b(if|for|while|case|catch)\b|\?\s*(?![?.])|&&|\|\||\?\?/g
  const decisions = structuralCode.match(decisionPattern) || []
  const complexity = sourceCode.trim() ? 1 + decisions.length : 0

  // Detect function declarations/expressions and assigned or property arrow
  // functions without counting a function expression twice.
  const functionPatterns = [
    /\bfunction\s*\*?\s*(?:[\w$]+\s*)?\(/g,
    /\b(?:const|let|var)\s+[\w$]+\s*=\s*(?:async\s*)?(?:\([^)]*\)\s*=>|[\w$]+\s*=>)/g,
    /\b[\w$]+\s*:\s*(?:async\s*)?(?:\([^)]*\)\s*=>|[\w$]+\s*=>)/g,
  ]
  const functions = functionPatterns.reduce(
    (total, pattern) => total + (structuralCode.match(pattern) || []).length,
    0,
  )
  // Calculate a heuristic maintainability score out of 100
let score = 100

if (loc === 0) {
  score = 0
} else {
  if (complexity > 10) {
    score -= 30
  } else if (complexity > 5) {
    score -= 15
  }

  if (functions > 0 && nloc / functions > 30) {
    score -= 20
  }

  if (functions === 0) {
    score -= 15
  }

  if (commentLines === 0) {
    score -= 10
  }

  if (blankLines > loc * 0.3) {
    score -= 5
  }
}

score = Math.max(0, Math.min(100, score))
setMaintainabilityScore(score)
// Explain how the maintainability score was calculated
const breakdown: {
  criterion: string
  impact: number
  reason: string
}[] = []

if (loc === 0) {
  breakdown.push({
    criterion: 'Source code',
    impact: 0,
    reason: 'No source code was provided for analysis.',
  })
} else {
  breakdown.push({
    criterion: 'Cyclomatic complexity',
    impact: complexity > 10 ? -30 : complexity > 5 ? -15 : 0,
    reason:
      complexity > 10
        ? 'High estimated complexity.'
        : complexity > 5
          ? 'Moderate estimated complexity.'
          : 'Estimated complexity is within the defined threshold.',
  })

  breakdown.push({
    criterion: 'Function size',
    impact: functions > 0 && nloc / functions > 30 ? -20 : 0,
    reason:
      functions > 0 && nloc / functions > 30
        ? 'Average non-comment lines per detected function exceed 30.'
        : 'No excessive function size was detected by this heuristic.',
  })

  breakdown.push({
    criterion: 'Function detection',
    impact: functions === 0 ? -15 : 0,
    reason:
      functions === 0
        ? 'No functions were detected by the current patterns.'
        : `${functions} function(s) detected.`,
  })

  breakdown.push({
    criterion: 'Comment lines',
    impact: commentLines === 0 ? -10 : 0,
    reason:
      commentLines === 0
        ? 'No comment lines were detected.'
        : `${commentLines} comment line(s) detected.`,
  })

  breakdown.push({
    criterion: 'Blank lines',
    impact: blankLines > loc * 0.3 ? -5 : 0,
    reason:
      blankLines > loc * 0.3
        ? 'Blank lines exceed 30% of total lines.'
        : 'Blank-line proportion is within the defined threshold.',
  })
}

setScoreBreakdown(breakdown)

  // Generate maintainability insights
  const insights: string[] = []

  if (loc === 0) {
    insights.push('Enter source code to begin the analysis.')
  } else {
    if (complexity > 10) {
      insights.push(
        'High estimated complexity: consider splitting complex logic into smaller functions.',
      )
    } else {
      insights.push(
        'Estimated complexity is within a manageable range for this basic heuristic.',
      )
    }

    if (functions > 0 && nloc / functions > 30) {
      insights.push(
        'The average non-comment line count per detected function is relatively high. Consider smaller functions.',
      )
    }

    if (commentLines === 0) {
      insights.push(
        'No comment lines were detected. Add explanatory comments where the logic is not self-explanatory.',
      )
    }

    if (blankLines > loc * 0.3) {
      insights.push(
        'Many blank lines were detected. Review formatting for consistency.',
      )
    }

    if (functions === 0) {
      insights.push(
        'No functions were detected by the current patterns. Check the language syntax or provide a larger snippet.',
      )
    }
  }

   setMaintainabilityInsights(insights)

  let backendRecord: any = null
  let backendError = ''

  if (sourceCode.trim()) {
    try {
      backendRecord = await apiRequest<any>('/api/v1/analyses', {
        method: 'POST',
        body: JSON.stringify({
          source_code: sourceCode,
          repository_name: selectedRepository || 'Unassigned',
          language: 'javascript',
        }),
      })
    } catch (error) {
      backendError = error instanceof Error ? error.message : 'Unknown API error'
      console.warn('Backend analysis save failed; keeping browser metrics:', error)
    }
  } else {
    backendError = 'Enter source code before running an analysis.'
  }

  const result = backendRecord
    ? {
        fileName: backendRecord.repository_name || 'Pasted source snippet',
        loc: Number(backendRecord.loc ?? loc),
        nloc: Number(backendRecord.nloc ?? nloc),
        comments: Number(backendRecord.comment_lines ?? commentLines),
        complexity: Number(backendRecord.cyclomatic_complexity ?? complexity),
        functions: Number(backendRecord.functions ?? functions),
      }
    : {
        fileName: 'Pasted source snippet',
        loc,
        nloc,
        comments: commentLines,
        complexity,
        functions,
      }

  setAnalysis(result)

  const finalScore = backendRecord && Number.isFinite(Number(backendRecord.maintainability_score))
    ? Number(backendRecord.maintainability_score)
    : score
  const finalInsights = backendRecord && Array.isArray(backendRecord.insights)
    ? backendRecord.insights
    : insights

  if (backendRecord) {
    setMaintainabilityScore(finalScore)
    setMaintainabilityInsights(finalInsights)
    setScoreBreakdown([{
      criterion: 'Backend heuristic estimate',
      impact: finalScore - 100,
      reason: 'Server-side heuristic based on estimated branching complexity and source size; it is not a validated industry-standard index.',
    }])
  }

  const historyEntry = {
    id: String(backendRecord?.id ?? createLocalId()),
    date: backendRecord?.created_at ? new Date(backendRecord.created_at).toLocaleString() : new Date().toLocaleString(),
    repository: backendRecord?.repository_name || selectedRepository || 'Unassigned analysis',
    loc: result.loc,
    nloc: result.nloc,
    comments: result.comments,
    complexity: result.complexity,
    functions: result.functions,
    score: finalScore,
  }

  setAnalysisHistory((previousHistory) =>
    [historyEntry, ...previousHistory.filter((item) => item.id !== historyEntry.id)].slice(0, 20),
  )

  setNotice(
    backendRecord
      ? `Analysis saved to the backend (ID: ${backendRecord.id}). Metrics and maintainability are heuristic estimates.`
      : `Browser analysis completed, but the backend did not save this run: ${backendError}`,
  )

  if (backendRecord) void loadBackendStatisticsFromApi()

  console.log('MetricLens analysis:', { ...result, blankLines, insights: finalInsights, backendRecord })

}


async function saveReportToBackend() {
  if (!reportTitle.trim()) {
    setNotice('Enter a report title before saving.')
    return
  }
  if (reportSections.length === 0) {
    setNotice('Select at least one report section before saving.')
    return
  }

  setIsSavingReport(true)
  try {
    const findings = [
      `Repositories registered: ${repositories.length}`,
      `Source analyses in the current workspace: ${analysisHistory.length}`,
      `Empirical studies: ${savedStudies.length}`,
      analysis
        ? `Latest analysis: LOC ${analysis.loc}, NLOC ${analysis.nloc}, estimated complexity ${analysis.complexity}, functions ${analysis.functions}.`
        : 'No source analysis is currently available.',
      savedStudies.length
        ? `Latest study: ${savedStudies[0].name}, ${savedStudies[0].metric}, ${savedStudies[0].before} → ${savedStudies[0].after}.`
        : 'No empirical study is currently available.',
    ].filter(Boolean)

    const recommendations = maintainabilityInsights.length
      ? maintainabilityInsights
      : ['Run a source analysis and review metric definitions before drawing conclusions.']

    const report = await apiRequest<any>('/api/v1/reports', {
      method: 'POST',
      body: JSON.stringify({
        title: reportTitle.trim(),
        summary: `MetricLens workspace snapshot. Included sections: ${reportSections.join(', ')}. Report content is a summary record; it is not a generated PDF.`,
        findings,
        recommendations,
      }),
    })

    setApiReports((previous) => [report, ...previous.filter((item) => item.id !== report.id)].slice(0, 100))
    setNotice(`Report metadata saved to backend (ID: ${report.id}). Use Download consolidated report for the local text export.`)
  } catch (error) {
    setNotice(error instanceof Error ? `Could not save report to backend: ${error.message}` : 'Could not save report to backend.')
  } finally {
    setIsSavingReport(false)
  }
}

async function deleteBackendReport(reportId: string) {
  try {
    await apiRequest<any>(`/api/v1/reports/${encodeURIComponent(reportId)}`, { method: 'DELETE' })
    setApiReports((previous) => previous.filter((item) => String(item.id) !== reportId))
    setNotice('Report record deleted from the backend.')
  } catch (error) {
    setNotice(error instanceof Error ? `Could not delete report: ${error.message}` : 'Could not delete report.')
  }
}

function downloadReport() {
  const repositorySection = repositories.flatMap((repo) => {
    const latest = analysisHistory.find(
      (entry) => entry.repository === repo,
    )

    return [
      `Repository: ${repo}`,
      latest
        ? `Latest metrics: LOC=${latest.loc}, NLOC=${latest.nloc}, Comment lines=${latest.comments ?? 0}, Complexity=${latest.complexity}, Functions=${latest.functions}, Maintainability=${latest.score}/100`
        : 'Analysis: No saved analysis available',
      latest ? `Last analyzed: ${latest.date}` : '',
      '',
    ]
  })

  const studySection = savedStudies.flatMap((study, index) => [
    `Study ${index + 1}: ${study.name}`,
    `Metric: ${study.metric}`,
    `Before: ${study.before}`,
    `After: ${study.after}`,
    `Relative change: ${
      study.change === null || study.change === undefined
        ? 'Not available'
        : `${study.change.toFixed(2)}%`
    }`,
    `Expected direction: ${study.direction || 'lower'}`,
    `Hypothesis: ${study.hypothesis || 'Not recorded'}`,
    `Conclusion: ${study.conclusion}`,
    `Date: ${study.date}`,
    '',
  ])

  const contentParts: string[] = [
    reportTitle.trim() || 'MetricLens Software Metrics Report',
    '='.repeat(60),
  ]

  if (reportSections.includes('metadata')) {
    contentParts.push(`Generated: ${new Date().toLocaleString()}`, `Active page: ${activePage}`, `Backend status: ${backendStatus}`, '')
  }
  if (reportSections.includes('gqm')) {
    contentParts.push(
      '1. GQM MEASUREMENT CONFIGURATION', '-'.repeat(35),
      `Goal: ${goal || 'Not configured'}`, `Viewpoint: ${viewpoint || 'Not configured'}`,
      `Purpose: ${purpose || 'Not configured'}`, `Question: ${question || 'Not configured'}`,
      `Metric: ${metricName || 'Not configured'} (${metricUnit || 'unit not specified'})`, '',
    )
  }
  if (reportSections.includes('analysis')) {
    contentParts.push(
      '2. LATEST SOURCE-CODE ANALYSIS', '-'.repeat(35),
      analysis ? [
        `File: ${analysis.fileName}`, `LOC: ${analysis.loc}`, `NLOC: ${analysis.nloc}`,
        `Comment lines: ${analysis.comments}`, `Complexity estimate: ${analysis.complexity}`,
        `Functions detected: ${analysis.functions}`, `Maintainability score: ${maintainabilityScore ?? 'Not available'}/100`,
      ].join('\n') : 'No source-code analysis is currently available.', '',
    )
  }
  if (reportSections.includes('repositories')) {
    contentParts.push(
      '3. REGISTERED REPOSITORIES', '-'.repeat(35),
      `Total registered repositories: ${repositories.length}`, '',
      ...(repositorySection.length ? repositorySection : ['No repositories registered.', '']),
    )
  }
  if (reportSections.includes('studies')) {
    contentParts.push(
      '4. EMPIRICAL STUDIES', '-'.repeat(35), `Total saved studies: ${savedStudies.length}`, '',
      ...(studySection.length ? studySection : ['No empirical studies saved.', '']),
    )
  }
  if (reportSections.includes('decisions')) {
    contentParts.push(
      '5. DECISION INTELLIGENCE SUMMARY', '-'.repeat(35),
      ...(savedStudies.length ? (() => {
        const latestStudy = savedStudies[0]
        const direction = latestStudy.direction || 'lower'
        const unchanged = latestStudy.before === latestStudy.after
        const improved = direction === 'higher' ? latestStudy.after > latestStudy.before : latestStudy.after < latestStudy.before
        return [
          `Latest study: ${latestStudy.name}`, `Metric: ${latestStudy.metric}`,
          `Evidence assessment: ${unchanged ? 'No change observed' : improved ? 'Change matches expected direction' : 'Change needs investigation'}`,
          `Suggested action: ${unchanged ? 'Review the intervention and the sensitivity of the measurement.' : improved ? 'Verify the improvement under comparable conditions and review trade-offs.' : 'Investigate the source change and measurement procedure.'}`,
          'Recommendations are rule-based and require engineering review.',
        ]
      })() : ['No saved empirical study is available for a decision summary.']), '',
    )
  }
  if (reportSections.includes('limitations')) {
    contentParts.push(
      '6. INTERPRETATION AND LIMITATIONS', '-'.repeat(35),
      'Source-code metrics and maintainability scores are heuristic estimates.',
      'Repository metrics represent analyzed source snippets associated with a repository, not an automatic scan of the entire repository.',
      'Before-and-after comparisons alone do not establish causation or statistical significance.',
      'Decision Intelligence recommendations are rule-based and should be reviewed by a software engineer.', '',
      'Generated by MetricLens - Software Metrics & Empirical Study Platform.',
    )
  }
  if (reportSections.length === 0) {
    contentParts.push('No report sections were selected. Return to Reports and select at least one section.')
  }
  const content = contentParts.join('\n')
  const blob = new Blob([content], {
    type: 'text/plain;charset=utf-8',
  })

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = `${
    (reportTitle.trim() || 'metriclens-report')
      .replace(/[^a-z0-9-_]+/gi, '-')
      .toLowerCase()
  }.txt`

  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)

  setNotice('Consolidated MetricLens report downloaded successfully.')
}

function downloadReproducibilityBundle() {
  const bundle = {
    product: 'MetricLens',
    generatedAt: new Date().toISOString(),
    activePage,
    backendStatus,
    gqm: { goal, viewpoint, purpose, question, metricName, metricUnit },
    selectedReportSections: reportSections,
    latestAnalysis: analysis ? { analysis, maintainabilityScore, scoreBreakdown, insights: maintainabilityInsights } : null,
    analysisHistory,
    repositories: repositories.map((repository) => ({
      repository,
      analyses: analysisHistory.filter((entry) => entry.repository === repository),
    })),
    empiricalStudies: savedStudies,
    interpretationNotes: [
      'Source-code metrics and maintainability score are heuristic estimates.',
      'Repository records refer to pasted source snippets associated with a repository; GitHub is not automatically cloned or scanned.',
      'Before-and-after changes do not alone establish causation or statistical significance.',
      'Decision recommendations are rule-based, not generated by a trained AI model.',
    ],
  }
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'MetricLens-Reproducibility-Bundle.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  setNotice('JSON reproducibility bundle downloaded successfully.')
}


  function pageHeading(description: string, Icon: typeof Target = Target) {
    return (
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/[0.06] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-blue-300">
            <Icon size={13} /> METRICLENS WORKSPACE
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{activePage}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{description}</p>
        </div>
        <button onClick={() => onNavigate('Dashboard')} className={secondary}><LayoutDashboard size={15} /> Dashboard</button>
      </div>
    )
  }

  function noticeBox() {
    return notice ? <div role="status" className="mt-5 rounded-lg border border-blue-400/15 bg-blue-400/[0.06] px-4 py-3 text-xs leading-5 text-blue-200">{notice}</div> : null
  }

  const before = Number(beforeValue)
  const after = Number(afterValue)
  const hasValidStudyValues =
    beforeValue.trim() !== '' &&
    afterValue.trim() !== '' &&
    Number.isFinite(before) &&
    Number.isFinite(after)
  const change = hasValidStudyValues && before !== 0
    ? ((after - before) / Math.abs(before)) * 100
    : null
  const studyImproved =
    hasValidStudyValues && before !== after &&
    (studyDirection === 'higher' ? after > before : after < before)
  const gqmReadinessFields = [goal, viewpoint, purpose, question, metricName, metricUnit]
  const gqmCompletedFields = gqmReadinessFields.filter((value) => value.trim().length > 0).length
  const gqmReadiness = Math.round((gqmCompletedFields / gqmReadinessFields.length) * 100)

  let content: ReactNode
  switch (activePage) {
    case 'Measurement Studio':
      content = <>
        {pageHeading('Create a measurement goal and build a traceable Goal–Question–Metric plan.', Target)}
        <section className={`${panel} mb-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-blue-300">PLAN READINESS</p>
              <h2 className="mt-2 text-sm font-semibold text-white">GQM definition completeness</h2>
              <p className="mt-1 text-xs text-slate-500">Fill the goal, viewpoint, purpose, question, metric, and unit before saving.</p>
            </div>
            <div className="text-right"><p className="text-2xl font-bold text-white">{gqmReadiness}%</p><p className="text-[10px] text-slate-500">{gqmCompletedFields}/6 fields</p></div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300 transition-all duration-300" style={{ width: `${gqmReadiness}%` }} /></div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {[['Goal', goal], ['Viewpoint', viewpoint], ['Purpose', purpose], ['Question', question], ['Metric', metricName], ['Unit', metricUnit]].map(([name, value]) => <div key={name} className={`rounded-lg border px-3 py-2 ${String(value).trim() ? 'border-emerald-400/15 bg-emerald-400/[0.04]' : 'border-amber-400/15 bg-amber-400/[0.04]'}`}><p className="text-[10px] text-slate-500">{name}</p><p className={`mt-1 text-xs font-medium ${String(value).trim() ? 'text-emerald-300' : 'text-amber-300'}`}>{String(value).trim() ? 'Defined' : 'Missing'}</p></div>)}
          </div>
        </section>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <section className={panel}>
            <h2 className="text-base font-semibold text-white">Measurement definition</h2>
            <p className="mt-1 text-xs text-slate-500">Describe what you want to improve and who needs the evidence.</p>
            <label className={`${label} mt-5`}>Goal statement<textarea className={field} rows={3} value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
            <label className={`${label} mt-4`}>Viewpoint<input className={field} value={viewpoint} onChange={(e) => setViewpoint(e.target.value)} placeholder="e.g. development team" /></label>
            <label className={`${label} mt-4`}>Purpose<input className={field} value={purpose} onChange={(e) => setPurpose(e.target.value)} /></label>
            <label className={`${label} mt-4`}>Measurement question<input className={field} value={question} onChange={(e) => setQuestion(e.target.value)} /></label>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"><label className={label}>Metric name<input className={field} value={metricName} onChange={(e) => setMetricName(e.target.value)} /></label><label className={label}>Metric unit<input className={field} value={metricUnit} onChange={(e) => setMetricUnit(e.target.value)} /></label></div>
            <button
  className={`${primary} mt-5`}
  onClick={async () => {
    if (
      !goal.trim() ||
      !viewpoint.trim() ||
      !purpose.trim() ||
      !question.trim() ||
      !metricName.trim() ||
      goal.trim().length < 10
    ) {
      setNotice(
        'Complete all fields. The goal statement must contain at least 10 characters.',
      )
      return
    }

    try {
      setNotice('Saving measurement goal...')

      
const payload = {
  title: goal.trim().slice(0, 150),
  description: goal.trim(),
  quality_attribute: 'Maintainability',
  measurement_object: 'Software application',
  viewpoint: viewpoint.trim(),
  purpose: purpose.trim(),
  question: question.trim(),
  metric_name: metricName.trim(),
  metric_unit: metricUnit.trim(),
}
const response = await fetch(`${API_BASE_URL}/api/v1/goals/`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(payload),
})

if (!response.ok) {
  const errorText = await response.text()
  throw new Error(errorText || `Request failed: ${response.status}`)
}

const savedGoal = await response.json()

setNotice(`Measurement goal saved successfully! Database ID: ${savedGoal.id}.`)

await loadSavedGoals()



      
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not save measurement goal: ${error.message}`
          : 'Could not save measurement goal. Check that the backend is running.',
      )
    }
  }}
>
  <CheckCircle2 size={16} />
  Save measurement plan
</button>
          </section>
          <section className={panel}>
            <h2 className="text-base font-semibold text-white">GQM traceability preview</h2><p className="mt-1 text-xs text-slate-500">Your current goal-to-metric chain.</p>
            {[['GOAL', goal || 'Add a goal statement', Target], ['QUESTION', question || 'Add a question', CircleHelp], ['METRIC', `${metricName || 'Add a metric'} · ${metricUnit || 'unit'}`, Gauge]].map(([kind, value, Icon]) => {
              const RowIcon = Icon as typeof Target
              return <div key={kind as string} className="mt-4 rounded-lg border border-white/[0.07] bg-white/[0.02] p-4"><div className="flex items-center gap-2 text-[10px] font-semibold tracking-widest text-blue-300"><RowIcon size={14} /> {kind as string}</div><p className="mt-2 text-sm text-slate-200">{value as string}</p></div>
            })}
            <div className="mt-4 rounded-lg bg-emerald-400/[0.05] p-3 text-xs leading-5 text-emerald-200">Good GQM plans make the connection between the business or quality goal, the question used to evaluate it, and the metric used to answer it explicit.</div>
          </section>
        </div>{noticeBox()}
      </>
      break
    case 'GQM Explorer':
      content = <>
        {pageHeading('Explore the relationship between goals, questions, and measurable software attributes.', Workflow)}
        <section className={`${panel} mb-5`}>
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.15em] text-blue-300">TRACEABILITY MAP</p><h2 className="mt-2 text-base font-semibold text-white">Goal → Question → Metric</h2><p className="mt-1 text-xs text-slate-500">Follow the logic chain that turns a quality objective into observable evidence.</p></div><span className="rounded-full border border-blue-300/15 bg-blue-300/[0.06] px-3 py-1.5 text-xs text-blue-200">Live GQM plan</span></div>
          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
            <div className="rounded-xl border border-white/[0.08] bg-slate-950/60 p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-semibold tracking-widest text-slate-500">STEP 01</span><Target size={18} className="text-blue-300" /></div><h3 className="mt-3 text-sm font-semibold text-white">Goal</h3><p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">Why measure?</p><p className="mt-3 min-h-[44px] break-words text-xs leading-5 text-slate-300">{goal || 'Not defined yet'}</p></div>
            <div className="hidden items-center justify-center text-blue-300 md:flex"><ArrowRight size={18}/></div>
            <div className="rounded-xl border border-white/[0.08] bg-slate-950/60 p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-semibold tracking-widest text-slate-500">STEP 02</span><CircleHelp size={18} className="text-blue-300" /></div><h3 className="mt-3 text-sm font-semibold text-white">Question</h3><p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">What must be known?</p><p className="mt-3 min-h-[44px] break-words text-xs leading-5 text-slate-300">{question || 'Not defined yet'}</p></div>
            <div className="hidden items-center justify-center text-blue-300 md:flex"><ArrowRight size={18}/></div>
            <div className="rounded-xl border border-white/[0.08] bg-slate-950/60 p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-semibold tracking-widest text-slate-500">STEP 03</span><Gauge size={18} className="text-blue-300" /></div><h3 className="mt-3 text-sm font-semibold text-white">Metric</h3><p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">What will be measured?</p><p className="mt-3 min-h-[44px] break-words text-xs leading-5 text-slate-300">{metricName ? `${metricName} (${metricUnit || 'unit not set'})` : 'Not defined yet'}</p></div>
          </div>
          <div className="mt-4 rounded-lg border border-cyan-300/10 bg-cyan-300/[0.035] p-3 text-xs leading-5 text-cyan-100/80"><strong className="text-cyan-200">Traceability check:</strong> The metric should directly answer the question, and the question should provide evidence about the stated goal. A populated chain does not itself prove that the metric is valid.</div>
        </section>
        <div className="grid gap-4 md:grid-cols-3">{[{n:'01',title:'Goal',desc:goal,icon:Target},{n:'02',title:'Question',desc:question,icon:CircleHelp},{n:'03',title:'Metric',desc:`${metricName} (${metricUnit})`,icon:Gauge}].map((item) => { const Icon = item.icon; return <div className={panel} key={item.n}><div className="flex items-center justify-between"><span className="text-xs text-slate-500">{item.n}</span><Icon size={20} className="text-blue-300" /></div><h2 className="mt-5 text-base font-semibold text-white">{item.title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{item.desc}</p></div>})}</div>
        <section className={`${panel} mt-5`}><h2 className="text-base font-semibold text-white">Edit the current GQM plan</h2><p className="mt-1 text-xs text-slate-500">Changes here are reflected in the Measurement Studio preview during this session.</p> <label className={`${label} mt-4`}>
    Select saved GQM plan

    <select
      className={field}
      value={selectedGoalId ?? ''}
      onChange={(e) => {
        const id = Number(e.target.value)
        const selectedGoal = savedGoals.find(
          (item: any) => item.id === id,
        )

       if (selectedGoal) {
  setSelectedGoalId(selectedGoal.id)
  localStorage.setItem(
  'metriclens_selected_goal_id',
  String(selectedGoal.id),
)
  setGoal(selectedGoal.description || selectedGoal.title || '')
  setViewpoint(selectedGoal.viewpoint ?? '')
  setPurpose(selectedGoal.purpose ?? '')
  setQuestion(selectedGoal.question ?? '')
  setMetricName(selectedGoal.metric_name ?? '')
  setMetricUnit(selectedGoal.metric_unit ?? '')
  setNotice('')
}
      }}
    >
      {savedGoals.map((item: any) => (
        <option key={item.id} value={item.id}>
          {item.title} (ID: {item.id})
        </option>
      ))}
    </select>
  </label>

  {/* YOUR EXISTING GOAL FIELD REMAINS HERE */}
 <label className={`${label} mt-4`}>Goal<textarea className={field} rows={2} value={goal} onChange={(e) => setGoal(e.target.value)} /></label><label className={`${label} mt-4`}>Question<input className={field} value={question} onChange={(e) => setQuestion(e.target.value)} /></label><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className={label}>Metric<input className={field} value={metricName} onChange={(e) => setMetricName(e.target.value)} /></label><label className={label}>Unit<input className={field} value={metricUnit} onChange={(e) => setMetricUnit(e.target.value)} /></label></div>

<button
  className={`${primary} mt-5`}
  onClick={async () => {
    if (!selectedGoalId) {
      setNotice('Please select a saved GQM plan first.')
      return
    }

    if (
      !goal.trim() ||
      !question.trim() ||
      !metricName.trim() ||
      !metricUnit.trim() ||
      goal.trim().length < 10
    ) {
      setNotice('Please complete all GQM fields before updating.')
      return
    }

    try {
      setNotice('Updating GQM plan...')

      const response = await fetch(
        `${API_BASE_URL}/api/v1/goals/${selectedGoalId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: goal.trim().slice(0, 150),
            description: goal.trim(),
            quality_attribute: 'Maintainability',
            measurement_object: 'Software application',
            viewpoint: viewpoint.trim() || 'Software Developer',
            purpose: purpose.trim() || 'Evaluation',
            question: question.trim(),
            metric_name: metricName.trim(),
            metric_unit: metricUnit.trim(),
          }),
        },
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(
          errorText || `Request failed: ${response.status}`,
        )
      }

      const updatedGoal = await response.json()
      setSelectedGoalId(updatedGoal.id)

localStorage.setItem(
  'metriclens_selected_goal_id',
  String(updatedGoal.id),
)

      setNotice(
        `GQM plan updated successfully! Database ID: ${updatedGoal.id}.`,
      )

      await loadSavedGoals()
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not update GQM plan: ${error.message}`
          : 'Could not update GQM plan. Check the backend connection.',
      )
    }
  }}
>
  Update GQM plan
</button>



</section>{noticeBox()}
      </>
      break
    case 'Metric Validation': {
  const validationCriteria = [
    {
      title: 'Definition is explicit',
      description: 'Metric has an understandable operational definition.',
    },
    {
      title: 'Unit and scale are specified',
      description: 'Measurement unit and scale are known.',
    },
    {
      title: 'Repeatable procedure',
      description: 'Another analyst can follow the same measurement steps.',
    },
    {
      title: 'Goal relevance',
      description: 'The metric helps answer the associated GQM question.',
    },
    {
      title: 'Data source is traceable',
      description: 'The source or collection procedure can be identified.',
    },
  ]

  const completedChecks = validationChecks.filter(Boolean).length
  const validationPercentage = Math.round((completedChecks / validationCriteria.length) * 100)

  const validationStatus =
    completedChecks === 5
      ? 'Validated'
      : completedChecks > 0
        ? 'Partially Validated'
        : 'Not Validated'

  content = (
    <>
      {pageHeading(
        'Check whether a metric is clearly defined, measurable, repeatable, and aligned with its intended goal.',
        ShieldCheck,
      )}

      <section className={panel}>
        <h2 className="text-base font-semibold text-white">
          Metric validation checklist
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Review the current metric definition. Select each criterion that
          your metric satisfies.
        </p>

        <div className="mt-5 rounded-xl border border-white/[0.08] bg-slate-900/60 p-5">
          <p className="text-xs text-slate-400">Metric under review</p>

          <h3 className="mt-2 text-lg font-semibold text-white">
            {metricName || 'No metric selected'}
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Goal: {goal}
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Question: {question}
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Unit: {metricUnit || 'Not specified'}
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className={panel}>
            <p className="text-xs text-slate-400">Criteria satisfied</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {completedChecks}/5
            </p>
          </div>

          <div className={panel}>
            <p className="text-xs text-slate-400">Validation score</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {validationPercentage}%
            </p>
          </div>

          <div className={panel}>
            <p className="text-xs text-slate-400">Review status</p>
            <p
              className={`mt-2 text-lg font-semibold ${
                completedChecks === 5
                  ? 'text-emerald-400'
                  : completedChecks > 0
                    ? 'text-amber-400'
                    : 'text-rose-400'
              }`}
            >
              {validationStatus}
            </p>
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${validationPercentage}%` }}
          />
        </div>

        <div className="mt-5 space-y-3">
          {validationCriteria.map((criterion, index) => (
            <label
              key={criterion.title}
              className="flex cursor-pointer gap-3 rounded-lg border border-white/[0.07] p-4 hover:bg-white/[0.02]"
            >
              <input
                type="checkbox"
                className="mt-1 accent-blue-500"
                checked={validationChecks[index]}
                onChange={(event) => {
                  const updatedChecks = [...validationChecks]
                  updatedChecks[index] = event.target.checked

                  setValidationChecks(updatedChecks)
                  setValidationRecorded(false)
                  setValidated(false)
                }}
              />

              <span>
                <span className="block text-sm font-medium text-slate-200">
                  {criterion.title}
                </span>

                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  {criterion.description}
                </span>
              </span>
            </label>
          ))}
        </div>

        <button
          className={`${primary} mt-5`}
          onClick={async () => {
            if (completedChecks === 0) {
              setNotice('Select at least one criterion before recording the review.')
              setValidationRecorded(false)
              setValidated(false)
              return
            }

            try {
              const result = await apiRequest<any>('/api/v1/validation/check', {
                method: 'POST',
                body: JSON.stringify({
                  metric_name: metricName.trim(),
                  metric_value: analysis?.complexity ?? 0,
                  expected_direction: studyDirection,
                  description: `Goal: ${goal}; Question: ${question}; Unit: ${metricUnit}. Manual review: ${completedChecks}/5 criteria satisfied.`,
                }),
              })
              setValidated(Boolean(result.valid))
              setValidationRecorded(true)
              const warningText = Array.isArray(result.warnings) && result.warnings.length
                ? ` Warnings: ${result.warnings.join(' ')}`
                : ''
              setNotice(`${result.message} Manual checklist: ${completedChecks}/5 (${validationPercentage}%). This API performs basic input checks, not full measurement-theory validation.${warningText}`)
            } catch (error) {
              setValidated(false)
              setValidationRecorded(false)
              setNotice(error instanceof Error ? `Backend validation failed: ${error.message}` : 'Backend validation failed. Check the API connection.')
            }
          }}
        >
          Record validation review
        </button>

        <button
          className={`${secondary} mt-3`}
          onClick={() => {
            const text = [
              'METRICLENS — METRIC VALIDATION REVIEW',
              `Generated: ${new Date().toLocaleString()}`,
              `Metric: ${metricName || 'Not specified'}`,
              `Unit: ${metricUnit || 'Not specified'}`,
              `Review status: ${validationStatus}`,
              `Criteria satisfied: ${completedChecks}/5 (${validationPercentage}%)`,
              '',
              ...validationCriteria.map((criterion, index) => `${validationChecks[index] ? '[x]' : '[ ]'} ${criterion.title} — ${criterion.description}`),
              '',
              'This checklist records a review, not an automatic proof of measurement validity.',
            ].join('\n')
            const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'MetricLens-Validation-Review.txt'
            document.body.appendChild(link)
            link.click()
            link.remove()
            URL.revokeObjectURL(url)
            setNotice('Validation review downloaded.')
          }}
        >
          <FileText size={14} /> Export validation review
        </button>

        {validationRecorded && (
          <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
            <p className="text-sm font-semibold text-emerald-300">
              <CheckCircle2 size={16} className="mr-2 inline" />
              Review recorded successfully
            </p>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              Metric: {metricName} · Score: {completedChecks}/5 ·
              {` ${validationPercentage}%`}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Status: {validationStatus}
            </p>

            {completedChecks < 5 && (
              <p className="mt-2 text-xs text-amber-300">
                Review the remaining criteria before considering this metric
                fully validated.
              </p>
            )}
          </div>
        )}
      </section>

      {noticeBox()}
    </>
  )

  break
}
    case 'Software Analyzer':
      content = <>
        {pageHeading('Paste a source-code snippet to calculate basic structural metrics directly in the browser.', Code2)}
        <section className={`${panel} mb-4`}> <label className="text-sm font-semibold text-white"> Repository to analyze </label> <p className="mt-1 text-xs text-slate-500"> Associate the analysis with a repository you've registered. </p> <select className={`${field} mt-3`} value={selectedRepository} onChange={(e) => setSelectedRepository(e.target.value)} > <option value="">Unassigned analysis</option> {repositories.map((repo, index) => ( <option key={`${repo}-${index}`} value={repo}> {repo} </option> ))} </select> {repositories.length === 0 && ( <p className="mt-2 text-xs text-amber-300"> No repositories registered yet. Add one in the Repositories page first. </p> )} </section>
        <section className={panel}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold text-white">Source code input</h2><p className="mt-1 text-xs text-slate-500">Pasted source text is sent to the MetricLens API for heuristic analysis; avoid submitting secrets or private code.</p></div><button className={secondary} onClick={() => {
  setSourceCode('')
  setAnalysis(null)
  setMaintainabilityScore(null)
  setMaintainabilityInsights([])
  setScoreBreakdown([])
  setNotice('Source input and active analysis cleared. Saved analysis history is preserved.')
}}>Clear input</button></div><textarea spellCheck={false} className={`${field} mt-4 font-mono text-xs leading-6`} rows={13} value={sourceCode} onChange={(e) => setSourceCode(e.target.value)} placeholder="Paste code here..." /><button className={`${primary} mt-4`} onClick={analyzeSource}><Code2 size={16} /> Analyze snippet</button></section>
        {analysis && <section className="mt-5">
  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-base font-semibold text-white">
        Analysis results
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        {analysis.fileName} · heuristic estimates
      </p>
    </div>

    <button
      className={secondary}
      onClick={() => {
        const rating =
          maintainabilityScore === null
            ? 'Not analyzed'
            : maintainabilityScore >= 85
              ? 'Excellent'
              : maintainabilityScore >= 70
                ? 'Good'
                : maintainabilityScore >= 50
                  ? 'Moderate'
                  : 'Needs Improvement'

        const report = [
          'METRICLENS - SOFTWARE ANALYSIS REPORT',
          '======================================',
          '',
          `File: ${analysis.fileName}`,
          `Generated: ${new Date().toLocaleString()}`,
          '',
          'SOURCE CODE METRICS',
          '-------------------',
          `Lines of Code (LOC): ${analysis.loc}`,
          `Non-comment Lines of Code (NLOC): ${analysis.nloc}`,
          `Comment Lines: ${analysis.comments}`,
          `Estimated Complexity: ${analysis.complexity}`,
          `Functions Detected: ${analysis.functions}`,
          '',
          'MAINTAINABILITY ASSESSMENT',
          '-------------------------',
          `Score: ${maintainabilityScore ?? 'Not calculated'} / 100`,
          `Rating: ${rating}`,
          '',
          'SCORE BREAKDOWN',
          '---------------',
          ...scoreBreakdown.map(
            (item) =>
              `${item.criterion}: ${item.impact} points | ${item.reason}`,
          ),
          '',
          'MAINTAINABILITY INSIGHTS',
          '------------------------',
          ...maintainabilityInsights.map(
            (insight, index) => `${index + 1}. ${insight}`,
          ),
          '',
          'Note: Metrics and the maintainability score are heuristic estimates.',
        ].join('\n')

        const blob = new Blob([report], {
          type: 'text/plain;charset=utf-8',
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = url
        link.download = 'MetricLens-Analysis-Report.txt'
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(url)

        setNotice('Analysis report downloaded successfully.')
      }}
    >
      Download analysis report
    </button>
  </div><div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{[['LOC',analysis.loc],['NLOC',analysis.nloc],['Comment lines',analysis.comments],['Complexity estimate',analysis.complexity],['Functions detected',analysis.functions]].map(([title,value]) => <div key={title} className={panel}><p className="text-xs text-slate-500">{title}</p><p className="mt-3 text-2xl font-semibold text-white">{value}</p></div>)}</div>
  <div className={`${panel} mt-4`}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Structural metric profile</h3><p className="mt-1 text-xs text-slate-500">Relative visual indicators from this analysis. Bars use their own scales and are not directly comparable across metrics.</p></div><span className="rounded-full border border-white/[0.08] px-3 py-1 text-[10px] text-slate-400">Current run</span></div>
    <div className="mt-5 space-y-4">
      {[{label:'Non-comment lines / LOC', value:analysis.loc ? Math.round((analysis.nloc / analysis.loc) * 100) : 0, display:`${analysis.nloc} / ${analysis.loc} lines`, color:'bg-blue-400'}, {label:'Comment lines / LOC', value:analysis.loc ? Math.round((analysis.comments / analysis.loc) * 100) : 0, display:`${analysis.comments} / ${analysis.loc} lines`, color:'bg-cyan-400'}, {label:'Complexity estimate', value:Math.min(100, Math.max(0, analysis.complexity * 8)), display:`${analysis.complexity} decision points (heuristic)`, color:analysis.complexity > 10 ? 'bg-rose-400' : analysis.complexity > 5 ? 'bg-amber-400' : 'bg-emerald-400'}, {label:'Detected functions', value:Math.min(100, analysis.functions * 10), display:`${analysis.functions} detected`, color:'bg-violet-400'}].map((metric) => <div key={metric.label}><div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="text-slate-300">{metric.label}</span><span className="text-slate-500">{metric.display}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${metric.color} transition-all duration-500`} style={{ width: `${metric.value}%` }} /></div></div>)}
    </div>
  </div>
  <div className={`${panel} mt-4`}>
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h3 className="text-sm font-semibold text-white">
        Maintainability Score
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Heuristic estimate based on the analyzed source code.
      </p>
    </div>

    <div className="text-right">
      <p className="text-3xl font-bold text-white">
        {maintainabilityScore ?? 0}
        <span className="text-sm font-normal text-slate-400"> / 100</span>
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {maintainabilityScore === null
          ? 'Not analyzed'
          : maintainabilityScore >= 85
            ? 'Excellent'
            : maintainabilityScore >= 70
              ? 'Good'
              : maintainabilityScore >= 50
                ? 'Moderate'
                : 'Needs Improvement'}
      </p>
    </div>
  </div>

  

  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
    <div
      className="h-full rounded-full bg-blue-500 transition-all duration-500"
      style={{ width: `${maintainabilityScore ?? 0}%` }}
    />
  </div>

  <div className={`${panel} mt-4`}>
  <h3 className="text-sm font-semibold text-white">
    Score Breakdown
  </h3>

  <p className="mt-1 text-xs text-slate-500">
    See how each criterion affects the final score.
  </p>

  <div className="mt-4 space-y-3">
    {scoreBreakdown.map((item, index) => (
      <div
        key={index}
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-3"
      >
        <div>
          <p className="text-sm font-medium text-white">
            {item.criterion}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {item.reason}
          </p>
        </div>

        <span
          className={`text-sm font-semibold ${
            item.impact < 0
              ? 'text-red-400'
              : 'text-emerald-400'
          }`}
        >
          {item.impact > 0 ? '+' : ''}
          {item.impact}
        </span>
      </div>
    ))}
  </div>

  <p className="mt-4 text-xs leading-5 text-slate-500">
    Note: This breakdown uses custom heuristic rules for educational
    purposes. It is not a standardized maintainability assessment.
  </p>
</div>
</div><div className={`${panel} mt-4`}>
  <h3 className="text-sm font-semibold text-white">
    Maintainability Insights
  </h3>

  <p className="mt-1 text-xs text-slate-500">
    Recommendations based on the source-code metrics calculated above.
  </p>

  {maintainabilityInsights.length > 0 ? (
    <div className="mt-4 space-y-3">
      {maintainabilityInsights.map((insight, index) => (
        <div
          key={index}
          className="rounded-lg border border-slate-700 bg-slate-900/60 p-3"
        >
          <p className="text-sm leading-6 text-slate-300">
            {insight}
          </p>
        </div>
      ))}
    </div>
  ) : (
    <p className="mt-3 text-sm text-slate-500">
      Analyze a source-code snippet to receive maintainability recommendations.
    </p>
  )}
</div></section>}<section className={`${panel} mt-5`}>
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-base font-semibold text-white">
        Analysis History
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Your 20 most recent source-code analyses.
      </p>
    </div>

    <button
      className={secondary}
      onClick={() => {
        if (window.confirm('Clear all saved analysis history?')) {
          setAnalysisHistory([])

          localStorage.removeItem('metriclens-analysis-history')

          setNotice('Analysis history cleared.')
        }
      }}
      disabled={analysisHistory.length === 0}
    >
      Clear history
    </button>
  </div>

  {analysisHistory.length === 0 ? (
    <p className="mt-4 text-sm text-slate-500">
      No analysis history yet. Analyze a source-code snippet to create your first record.
    </p>
  ) : (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-700 text-xs text-slate-500">
            <th className="px-3 py-3">Date</th>
            <th className="px-3 py-3">Repository</th>
            <th className="px-3 py-3">LOC</th>
            <th className="px-3 py-3">NLOC</th>
            <th className="px-3 py-3">Comments</th>
            <th className="px-3 py-3">Complexity</th>
            <th className="px-3 py-3">Functions</th>
            <th className="px-3 py-3">Score</th>
          </tr>
        </thead>

        <tbody>
          {analysisHistory.map((entry) => (
            <tr
              key={entry.id}
              className="border-b border-slate-800 text-slate-300"
            >
              <td className="px-3 py-3 text-xs">{entry.date}</td>
              <td className="px-3 py-3 text-xs">
  {entry.repository || 'Unassigned analysis'}
</td>
              <td className="px-3 py-3">{entry.loc}</td>
              <td className="px-3 py-3">{entry.nloc}</td>
              <td className="px-3 py-3">{entry.comments ?? 0}</td>
              <td className="px-3 py-3">{entry.complexity}</td>
              <td className="px-3 py-3">{entry.functions}</td>
              <td className="px-3 py-3 font-semibold text-white">
                {entry.score}/100
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>{noticeBox()}
      </>
      break
    case 'Empirical Study Lab':
      content = <>
        {pageHeading('Set up a small before-and-after comparison and inspect the observed change.', FlaskConical)}
       <section className={panel}>
  <h2 className="text-base font-semibold text-white">Study configuration</h2>

<label className={`${label} mt-4`}>
Study name
<input
className={field}
value={studyName}
onChange={(e) => setStudyName(e.target.value)}
placeholder="e.g. Refactoring Impact Study"
/> </label>

  <div className="mt-4 grid gap-4 sm:grid-cols-2">
    <label className={label}>
      Metric being measured
      <select
        className={field}
        value={studyMetric}
        onChange={(e) => setStudyMetric(e.target.value)}
      >
        <option value="Cyclomatic Complexity">Cyclomatic Complexity</option>
        <option value="Lines of Code (LOC)">Lines of Code (LOC)</option>
        <option value="Defect Count">Defect Count</option>
        <option value="Execution Time">Execution Time</option>
        <option value="Maintainability Score">Maintainability Score</option>
      </select>
    </label>


<label className={label}>
  Expected outcome
  <select
    className={field}
    value={studyDirection}
    onChange={(e) => setStudyDirection(e.target.value)}
  >
    <option value="lower">Lower value is better</option>
    <option value="higher">Higher value is better</option>
  </select>
</label>


  </div>

<label className={`${label} mt-4`}>
Study hypothesis
<textarea
className={field}
rows={2}
value={studyHypothesis}
onChange={(e) => setStudyHypothesis(e.target.value)}
placeholder="e.g. Refactoring will reduce cyclomatic complexity."
/> </label>

  <div className="mt-4 grid gap-4 sm:grid-cols-2">
    <label className={label}>
      Baseline value
      <input
        type="number"
        min="0"
        step="any"
        className={field}
        value={beforeValue}
        onChange={(e) => setBeforeValue(e.target.value)}
      />
    </label>


<label className={label}>
  Comparison value
  <input
    type="number"
    className={field}
    value={afterValue}
    onChange={(e) => setAfterValue(e.target.value)}
  />
</label>


  </div>

  <p className="mt-3 text-xs text-slate-500">
    Record comparable observations before and after a change. Interpret results
    according to the selected metric and hypothesis.
  </p>
</section>

        <div className="mt-5 grid gap-4 md:grid-cols-3"><div className={panel}><p className="text-xs text-slate-500">Study</p><p className="mt-2 text-sm font-semibold text-white">{studyName || 'Untitled study'}</p></div><div className={panel}><p className="text-xs text-slate-500">Absolute difference</p><p className="mt-2 text-2xl font-semibold text-white">{hasValidStudyValues ? (after-before).toFixed(2) : '—'}</p></div><div className={panel}><p className="text-xs text-slate-500">Relative change</p><p className={`mt-2 text-2xl font-semibold ${studyImproved ? 'text-emerald-300' : hasValidStudyValues && before !== after ? 'text-rose-300' : 'text-amber-300'}`}>{change === null || !Number.isFinite(change) ? 'N/A' : `${change > 0 ? '+' : ''}${change.toFixed(1)}%`}</p></div></div><div className={`${panel} mt-5`}><h2 className="text-sm font-semibold text-white">Interpretation</h2><p className="mt-2 text-sm leading-6 text-slate-400">{!hasValidStudyValues ? 'Enter numeric baseline and comparison values. Relative change is undefined when the baseline is zero.' : before === after ? 'The two observations are equal. No numerical change was observed.' : `${after > before ? 'The observed value increased' : 'The observed value decreased'} ${change === null ? `by ${Math.abs(after - before).toFixed(2)} units; relative change is unavailable because the baseline is zero` : `by ${Math.abs(change).toFixed(1)}%`}. ${studyImproved ? 'This aligns with the selected expected direction, but should still be checked against measurement consistency and study context.' : 'This does not align with the selected expected direction. Review the hypothesis, measurement consistency, and possible trade-offs.'}`}</p></div><section className={`${panel} mt-5`}>
  <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.15em] text-violet-300">COMPARISON VIEW</p><h2 className="mt-2 text-base font-semibold text-white">Baseline vs. comparison</h2><p className="mt-1 text-xs text-slate-500">The bars are scaled to the larger absolute value for this pair.</p></div><span className={`rounded-full border px-3 py-1.5 text-xs ${!hasValidStudyValues ? 'border-slate-700 text-slate-400' : studyImproved ? 'border-emerald-400/20 text-emerald-300' : before === after ? 'border-amber-400/20 text-amber-300' : 'border-rose-400/20 text-rose-300'}`}>{!hasValidStudyValues ? 'Awaiting valid values' : studyImproved ? 'Expected direction observed' : before === after ? 'No change' : 'Review outcome'}</span></div>
  {(() => { const scale = Math.max(Math.abs(before || 0), Math.abs(after || 0), 1); return <div className="mt-5 space-y-4">{[{label:'Baseline', value:before, color:'bg-slate-500'},{label:'Comparison', value:after, color:studyImproved ? 'bg-emerald-400' : 'bg-blue-400'}].map((item) => <div key={item.label}><div className="mb-1.5 flex items-center justify-between text-xs"><span className="text-slate-300">{item.label}</span><span className="font-semibold text-white">{hasValidStudyValues ? item.value.toLocaleString() : '—'}</span></div><div className="h-3 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${item.color} transition-all duration-300`} style={{ width: `${hasValidStudyValues ? Math.min(100, (Math.abs(item.value) / scale) * 100) : 0}%` }} /></div></div>)}</div> })()}
  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="rounded-lg border border-white/[0.06] p-3"><p className="text-xs text-slate-500">Absolute difference</p><p className="mt-2 text-lg font-semibold text-white">{hasValidStudyValues ? (after - before).toFixed(2) : '—'}</p></div><div className="rounded-lg border border-white/[0.06] p-3"><p className="text-xs text-slate-500">Relative change</p><p className="mt-2 text-lg font-semibold text-white">{change === null || !Number.isFinite(change) ? 'N/A' : `${change > 0 ? '+' : ''}${change.toFixed(2)}%`}</p></div><div className="rounded-lg border border-white/[0.06] p-3"><p className="text-xs text-slate-500">Interpretation basis</p><p className="mt-2 text-sm font-semibold text-white">{studyDirection === 'higher' ? 'Higher is better' : 'Lower is better'}</p></div></div>
</section>

<div className={`${panel} mt-5`}>
  <h2 className="text-base font-semibold text-white">
    Save empirical study</h2>

  <p className="mt-2 text-sm text-slate-400">
    Save the current comparison to the MetricLens API for this backend session.
  </p>

  <button
    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
    onClick={async () => {
      const baseline = Number(beforeValue)
      const comparison = Number(afterValue)

      if (!studyName.trim()) {
        setNotice('Enter a study name before saving.')
        return
      }

      if (
        beforeValue.trim() === '' ||
        afterValue.trim() === '' ||
        !Number.isFinite(baseline) ||
        !Number.isFinite(comparison) ||
        baseline < 0 ||
        comparison < 0
      ) {
        setNotice('Enter valid non-negative baseline and comparison values.')
        return
      }

      try {
        setNotice('Saving empirical study to backend...')
        const saved = await apiRequest<any>('/api/v1/studies', {
          method: 'POST',
          body: JSON.stringify({
            name: studyName.trim(),
            metric: studyMetric,
            before: baseline,
            after: comparison,
            direction: studyDirection,
            hypothesis: studyHypothesis,
            repository_name: selectedRepository || '',
          }),
        })

        const entry = {
          id: String(saved.id),
          name: String(saved.name || studyName.trim()),
          metric: String(saved.metric || studyMetric),
          direction: String(saved.direction || studyDirection),
          hypothesis: String(saved.hypothesis || studyHypothesis),
          before: Number(saved.before ?? baseline),
          after: Number(saved.after ?? comparison),
          change: saved.change_percent == null ? null : Number(saved.change_percent),
          conclusion: String(saved.conclusion || 'No conclusion recorded.'),
          date: saved.created_at ? new Date(saved.created_at).toLocaleString() : new Date().toLocaleString(),
        }

        const updatedStudies = [entry, ...savedStudies.filter((item) => item.id !== entry.id)].slice(0, 100)
        setSavedStudies(updatedStudies)
        localStorage.setItem('metriclens-empirical-studies', JSON.stringify(updatedStudies))
        setNotice(`Study saved to backend (ID: ${entry.id}). Descriptive change does not imply statistical significance.`)
        void loadBackendStatisticsFromApi()
      } catch (error) {
        setNotice(error instanceof Error
          ? `Could not save study to backend: ${error.message}`
          : 'Could not save study to backend. Check the API connection.')
      }
    }}
  >
    Save Study
  </button>

  {noticeBox()}
</div>

<div className={`${panel} mt-5`}>
  <div className="flex items-center justify-between gap-3">
    <h2 className="text-base font-semibold text-white">Study history</h2>

    {savedStudies.length > 0 && (
      <button
        className="text-sm text-rose-300 hover:text-rose-200"
        onClick={async () => {
          const deletionResults = await Promise.allSettled(
            savedStudies.map((study) => apiRequest<any>(`/api/v1/studies/${encodeURIComponent(study.id)}`, { method: 'DELETE' })),
          )
          const failedDeletes = deletionResults.filter((result) => result.status === 'rejected').length
          localStorage.removeItem('metriclens-empirical-studies')
          setSavedStudies([])
          await loadStudiesFromApi()
          await loadBackendStatisticsFromApi()
          setNotice(failedDeletes
            ? 'Browser study history cleared. One or more records could not be deleted from the API; refresh the list to see remaining server records.'
            : 'Study records cleared from the backend and browser.')
        }}
      >
        Clear history
      </button>
    )}
  </div>

  {savedStudies.length === 0 ? (
    <p className="mt-4 text-sm text-slate-400">
      No saved studies yet. Save your first comparison to see it here.
    </p>
  ) : (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-slate-500">
          <tr>
            <th className="p-3">Study</th>
            <th className="p-3">Metric</th>
            <th className="p-3">Before</th>
            <th className="p-3">After</th>
            <th className="p-3">Change</th>
            <th className="p-3">Conclusion</th>
          </tr>
        </thead>

        <tbody>
          {savedStudies.map((study) => (
            <tr key={study.id} className="border-t border-slate-800">
              <td className="p-3 text-white">{study.name}</td>
              <td className="p-3 text-slate-300">{study.metric}</td>
              <td className="p-3 text-slate-300">{study.before}</td>
              <td className="p-3 text-slate-300">{study.after}</td>
              <td className="p-3 text-slate-300">
                {study.change == null || !Number.isFinite(study.change)
                  ? 'N/A'
                  : `${study.change > 0 ? '+' : ''}${study.change.toFixed(1)}%`}
              </td>
              <td className="p-3 text-slate-300">{study.conclusion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
      </>
      break
    case 'Results & Statistics':
      
  content = <>
    {pageHeading('Explore software metrics and evaluate before-and-after study outcomes.', BarChart3)}

    {apiStatistics && <section className={`${panel} mb-5`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-[10px] font-semibold tracking-[0.15em] text-cyan-300">BACKEND SUMMARY</p><h2 className="mt-2 text-base font-semibold text-white">API-backed results and statistics</h2><p className="mt-1 text-xs text-slate-500">Calculated from records currently held by the backend.</p></div>
        <button className={secondary} onClick={() => void loadBackendStatisticsFromApi()}><RefreshCw size={14} /> Refresh statistics</button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[{ label: 'Analyses', value: apiStatistics.total_analyses ?? 0 }, { label: 'Studies', value: apiStatistics.total_studies ?? 0 }, { label: 'Improvements', value: apiStatistics.improvements_observed ?? 0 }, { label: 'Mean maintainability', value: apiStatistics.average_maintainability_score == null ? '—' : `${apiStatistics.average_maintainability_score}/100` }, { label: 'Mean change', value: apiStatistics.average_change_percent == null ? '—' : `${apiStatistics.average_change_percent}%` }].map((item) => <div key={item.label} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3"><p className="text-[10px] text-slate-500">{item.label}</p><p className="mt-2 text-lg font-semibold text-white">{item.value}</p></div>)}
      </div>
      <p className="mt-3 text-[10px] text-slate-500">{apiStatistics.note || 'Descriptive statistics only; no significance testing is performed by this summary endpoint.'}</p>
    </section>}

    {(() => {
      const studies = savedStudies

      const improvedStudies = studies.filter((study) => {
  if (study.before === study.after) return false

  return study.direction === 'higher'
    ? study.after > study.before
    : study.after < study.before
}).length

      const averageChange =
        studies.filter((study) => study.change != null && Number.isFinite(study.change)).length > 0
          ? studies
              .filter((study) => study.change != null && Number.isFinite(study.change))
              .reduce((sum, study) => sum + (study.change ?? 0), 0) /
            studies.filter((study) => study.change != null && Number.isFinite(study.change)).length
          : null

      return (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className={panel}>
              <p className="text-xs text-slate-500">Saved studies</p>
              <p className="mt-3 text-3xl font-semibold text-white">{studies.length}</p>
              <p className="mt-2 text-xs text-slate-400">Empirical comparisons recorded</p>
            </div>

            <div className={panel}>
              <p className="text-xs text-slate-500">Improvements observed</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-300">{improvedStudies}</p>
              <p className="mt-2 text-xs text-slate-400">Changes aligned with the expected direction</p>
            </div>

            <div className={panel}>
              <p className="text-xs text-slate-500">Average relative change</p>
              <p className="mt-3 text-3xl font-semibold text-white">
                {averageChange === null ? '—' : `${averageChange > 0 ? '+' : ''}${averageChange.toFixed(1)}%`}
              </p>
              <p className="mt-2 text-xs text-slate-400">Across studies with a defined baseline</p>
            </div>
          </div>

          <section className={`${panel} mt-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.15em] text-cyan-300">COMPARATIVE VISUALS</p><h2 className="mt-2 text-base font-semibold text-white">Study-by-study change profile</h2><p className="mt-1 text-xs text-slate-500">Each pair is normalized within its study to make direction visible without mixing the units of different metrics.</p></div><span className="rounded-full border border-white/[0.08] px-3 py-1.5 text-[10px] text-slate-400">Latest {Math.min(studies.length, 6)} studies</span></div>
            {studies.length === 0 ? <p className="mt-4 text-sm text-slate-500">No values to visualize yet. Save a study in Empirical Study Lab first.</p> : <div className="mt-5 space-y-5">{studies.slice(0, 6).map((study) => { const largest = Math.max(Math.abs(study.before), Math.abs(study.after), 1); const beforeWidth = Math.min(100, (Math.abs(study.before) / largest) * 100); const afterWidth = Math.min(100, (Math.abs(study.after) / largest) * 100); const matches = study.before !== study.after && (study.direction === 'higher' ? study.after > study.before : study.after < study.before); return <div key={study.id} className="rounded-lg border border-white/[0.06] p-3"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-medium text-white">{study.name}</p><p className="mt-1 text-[10px] text-slate-500">{study.metric} · {study.date}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] ${matches ? 'bg-emerald-400/10 text-emerald-300' : study.before === study.after ? 'bg-amber-400/10 text-amber-300' : 'bg-rose-400/10 text-rose-300'}`}>{matches ? 'Expected direction' : study.before === study.after ? 'No change' : 'Review'}</span></div><div className="grid gap-3 sm:grid-cols-2"><div><div className="mb-1 flex justify-between text-[10px]"><span className="text-slate-500">Baseline</span><span className="text-slate-300">{study.before}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-slate-500" style={{ width: `${beforeWidth}%` }} /></div></div><div><div className="mb-1 flex justify-between text-[10px]"><span className="text-slate-500">Comparison</span><span className="text-slate-300">{study.after}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${matches ? 'bg-emerald-400' : 'bg-blue-400'}`} style={{ width: `${afterWidth}%` }} /></div></div></div></div>})}</div>}
          </section>

          <div className={`${panel} mt-5`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">Empirical study results</h2>
                <p className="mt-2 text-xs text-slate-400">
                  Baseline and comparison values from saved studies.
                </p>
                <button
  className={`${primary} mt-4`}
  onClick={() => {
    if (studies.length === 0) {
      window.alert('Save an empirical study before downloading the report.')
      return
    }

    const report = [
      'METRICLENS — RESULTS & STATISTICS REPORT',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      `Total studies: ${studies.length}`,
      `Improvements observed: ${improvedStudies}`,
      `Average relative change: ${
        averageChange === null ? 'N/A' : `${averageChange.toFixed(2)}%`
      }`,
      '',
      ...studies.flatMap((study, index) => [
        `STUDY ${index + 1}: ${study.name}`,
        `Metric: ${study.metric}`,
        `Hypothesis: ${study.hypothesis || 'Not recorded'}`,
        `Expected direction: ${study.direction || 'lower'}`,
        `Baseline: ${study.before}`,
        `Comparison: ${study.after}`,
        `Absolute difference: ${(study.after - study.before).toFixed(2)}`,
        `Relative change: ${
          study.change === null ? 'N/A' : `${study.change.toFixed(2)}%`
        }`,
        `Conclusion: ${study.conclusion}`,
        `Date: ${study.date}`,
        '',
      ]),
      'Note: Observed changes do not independently establish causation or statistical significance.',
    ].join('\n')

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'MetricLens-Results-Report.txt'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }}
>
  Download Results Report
</button>
              </div>
              <button className={primary} onClick={() => onNavigate('Empirical Study Lab')}>
                New study <ArrowRight size={14} />
              </button>
            </div>

            {studies.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-700 p-6 text-center">
                <BarChart3 className="mx-auto text-slate-500" size={28} />
                <h3 className="mt-3 text-sm font-semibold text-white">No saved studies yet</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Create and save a before-and-after comparison in Empirical Study Lab to see statistics here.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {studies.map((study) => {
                  const largest = Math.max(Math.abs(study.before), Math.abs(study.after), 1)
                  const beforeWidth = (Math.abs(study.before) / largest) * 100
                  const afterWidth = (Math.abs(study.after) / largest) * 100

                  return (
                    <div key={study.id} className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-white">{study.name}</h3>
                          <p className="mt-1 text-xs text-slate-400">{study.metric} · {study.date}</p>
                        </div>
                        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                          {study.change == null || !Number.isFinite(study.change) ? 'Change N/A' : `${study.change > 0 ? '+' : ''}${study.change.toFixed(1)}%`}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3">
                        <div>
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="text-slate-400">Baseline</span>
                            <span className="text-white">{study.before}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-800">
                            <div className="h-2 rounded-full bg-blue-400" style={{ width: `${beforeWidth}%` }} />
                          </div>
                        </div>

                        <div>
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="text-slate-400">Comparison</span>
                            <span className="text-white">{study.after}</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-800">
                            <div className="h-2 rounded-full bg-emerald-400" style={{ width: `${afterWidth}%` }} />
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-300">{study.conclusion}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {analysis && (
            <div className={`${panel} mt-5`}>
              <h2 className="text-base font-semibold text-white">Latest software analysis</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  ['LOC', analysis.loc],
                  ['NLOC', analysis.nloc],
                  ['Comments', analysis.comments],
                  ['Complexity', analysis.complexity],
                  ['Functions', analysis.functions],
                ].map(([title, value]) => (
                  <div key={title} className="rounded-xl border border-slate-800 p-3">
                    <p className="text-xs text-slate-500">{title}</p>
                    <p className="mt-2 text-xl font-semibold text-white">{value}</p>
                  </div>
                ))}
              </div>
              <button className={`${primary} mt-4`} onClick={() => onNavigate('Software Analyzer')}>
                Open Software Analyzer <ArrowRight size={14} />
              </button>
            </div>
          )}
        </>
      )
    })()}
  </>


      break
    case 'Decision Intelligence':
      
  content = <>
    {pageHeading('Turn measured evidence into explainable recommendations and practical next steps.', BrainCircuit)}

    {(() => {
      type Study = {
        id: string
        name: string
        metric: string
        before: number
        after: number
        change: number | null
        conclusion: string
        date: string
        direction?: string
        hypothesis?: string
      }

      let studies: Study[] = []

      try {
        const stored = localStorage.getItem('metriclens-empirical-studies')
        studies = stored ? JSON.parse(stored) : []
      } catch {
        studies = []
      }

      const latestStudy = studies[0]

      const getAssessment = (study: Study) => {
        if (study.before === study.after) {
          return {
            status: 'No change observed',
            detail: 'The baseline and comparison values are equal. Review whether the intervention affected the selected metric.',
            color: 'text-amber-300',
          }
        }

        const direction = study.direction || 'lower'
        const improved =
          direction === 'higher'
            ? study.after > study.before
            : study.after < study.before

        return improved
          ? {
              status: 'Change matches expected direction',
              detail: 'The observed change is consistent with the selected direction of improvement. Validate it against the study context before making a decision.',
              color: 'text-emerald-300',
            }
          : {
              status: 'Change needs investigation',
              detail: 'The observed change does not match the selected direction of improvement. Inspect the code changes, measurement procedure, and possible trade-offs.',
              color: 'text-rose-300',
            }
      }

      const recommendations = latestStudy
        ? (() => {
            const metric = String(latestStudy.metric || '').toLowerCase()
            const direction = latestStudy.direction || 'lower'
            const improved =
              direction === 'higher'
                ? latestStudy.after > latestStudy.before
                : latestStudy.after < latestStudy.before

            let metricAdvice = ''

            if (metric.includes('complexity')) {
              metricAdvice = improved
                ? 'Review the refactored functions to confirm that reduced complexity has not introduced duplicated logic or hidden dependencies.'
                : 'Inspect highly branched functions and consider extracting smaller, cohesive methods. Recalculate complexity after changes.'
            } else if (metric.includes('maintainability')) {
              metricAdvice = improved
                ? 'Review readability, modularity, and test coverage to confirm the maintainability improvement.'
                : 'Inspect code duplication, naming, method length, and dependencies to identify maintainability risks.'
            } else if (metric.includes('defect')) {
              metricAdvice = improved
                ? 'Verify defect counts over comparable observation periods and check whether testing effort remained consistent.'
                : 'Classify the observed defects, identify recurring root causes, and review test coverage.'
            } else if (metric.includes('execution') || metric.includes('time')) {
              metricAdvice = improved
                ? 'Repeat performance measurements under comparable workloads and hardware conditions.'
                : 'Profile execution hotspots and compare performance under controlled workloads.'
            } else if (metric.includes('lines of code') || metric.includes('(loc)')) {
              metricAdvice = 'Review the code removed or added. A smaller codebase is not automatically better; verify that functionality, readability, and tests are preserved.'
            } else {
              metricAdvice = 'Review the measurement definition, compare equivalent versions, and collect additional observations before deciding on corrective action.'
            }

            return [
              {
                title: 'Interpret the observed result',
                detail: getAssessment(latestStudy).detail,
              },
              {
                title: 'Metric-specific recommendation',
                detail: metricAdvice,
              },
              {
                title: 'Validate the evidence',
                detail: 'Repeat the measurement where possible, use comparable conditions, and document limitations before drawing a general conclusion.',
              },
            ]
          })()
        : [
            {
              title: 'Create an empirical study',
              detail: 'Record baseline and comparison values in Empirical Study Lab to enable evidence-based recommendations.',
            },
            {
              title: 'Run a software analysis',
              detail: 'Use Software Analyzer to collect source-code measurements that can support your investigation.',
            },
            {
              title: 'Define a clear hypothesis',
              detail: 'Specify the expected change and ensure the selected metric directly addresses your measurement question.',
            },
          ]

      return (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className={panel}>
              <p className="text-xs text-slate-500">Studies analyzed</p>
              <p className="mt-3 text-3xl font-semibold text-white">{studies.length}</p>
              <p className="mt-2 text-xs text-slate-400">Saved empirical comparisons</p>
            </div>

            <div className={panel}>
              <p className="text-xs text-slate-500">Latest metric</p>
              <p className="mt-3 text-lg font-semibold text-white">
                {latestStudy?.metric || 'No study available'}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {latestStudy?.name || 'Create a study to begin'}
              </p>
            </div>

            <div className={panel}>
              <p className="text-xs text-slate-500">Evidence assessment</p>
              <p className={`mt-3 text-sm font-semibold ${latestStudy ? getAssessment(latestStudy).color : 'text-amber-300'}`}>
                {latestStudy ? getAssessment(latestStudy).status : 'Awaiting data'}
              </p>
              <p className="mt-2 text-xs text-slate-400">Based on the expected direction</p>
            </div>
          </div>

          {latestStudy ? (
            <section className={`${panel} mt-5`}>
              <h2 className="text-base font-semibold text-white">Latest study evidence</h2>
              <p className="mt-2 text-sm text-slate-400">{latestStudy.name}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-800 p-3">
                  <p className="text-xs text-slate-500">Baseline</p>
                  <p className="mt-2 text-xl font-semibold text-white">{latestStudy.before}</p>
                </div>
                <div className="rounded-lg border border-slate-800 p-3">
                  <p className="text-xs text-slate-500">Comparison</p>
                  <p className="mt-2 text-xl font-semibold text-white">{latestStudy.after}</p>
                </div>
                <div className="rounded-lg border border-slate-800 p-3">
                  <p className="text-xs text-slate-500">Relative change</p>
                  <p className="mt-2 text-xl font-semibold text-white">
                    {latestStudy.change == null || !Number.isFinite(latestStudy.change)
                      ? 'N/A'
                      : `${latestStudy.change > 0 ? '+' : ''}${latestStudy.change.toFixed(1)}%`}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Assessment
                </p>
                <p className={`mt-2 text-sm font-semibold ${getAssessment(latestStudy).color}`}>
                  {getAssessment(latestStudy).status}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {getAssessment(latestStudy).detail}
                </p>
                {latestStudy.hypothesis && (
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    <span className="font-medium text-slate-300">Hypothesis: </span>
                    {latestStudy.hypothesis}
                  </p>
                )}
              </div>
            </section>
          ) : (
            <section className={`${panel} mt-5`}>
              <h2 className="text-base font-semibold text-white">No empirical evidence available</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Save a before-and-after study first. Recommendations will then use its metric, values, and expected direction.
              </p>
              <button
                className={`${primary} mt-4`}
                onClick={() => onNavigate('Empirical Study Lab')}
              >
                Open Empirical Study Lab <ArrowRight size={14} />
              </button>
            </section>
          )}

          <section className={`${panel} mt-5`}>
            <h2 className="text-base font-semibold text-white">Recommended next steps</h2>
            <p className="mt-2 text-xs text-slate-400">
              {latestStudy
                ? 'Recommendations are tailored to the latest saved study.'
                : 'Recommended actions to establish a reliable evidence base.'}
            </p>

            {recommendations.map((item, index) => (
              <div key={item.title} className="mt-4 flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-400/10 text-xs text-blue-300">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-medium text-slate-200">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-400">{item.detail}</p>
                </div>
              </div>
            ))}
          </section>
          <section className={`${panel} mt-5`}>
  <h2 className="text-base font-semibold text-white">
    Risk & Priority Assessment
  </h2>

  <p className="mt-2 text-xs text-slate-400">
    A rule-based priority to help decide what to investigate next.
  </p>

  {latestStudy ? (
    (() => {
      const direction = latestStudy.direction || 'lower'

      const improved =
        direction === 'higher'
          ? latestStudy.after > latestStudy.before
          : latestStudy.after < latestStudy.before

      const unchanged = latestStudy.after === latestStudy.before

      const priority = unchanged
        ? {
            label: 'MEDIUM PRIORITY',
            color: 'text-amber-300',
            background: 'border-amber-400/20 bg-amber-400/[0.05]',
            reason: 'No numerical change was observed between the baseline and comparison.',
            action: 'Check whether the intervention affected this metric and whether a more sensitive measurement is needed.',
          }
        : improved
          ? {
              label: 'LOWER INVESTIGATION PRIORITY',
              color: 'text-emerald-300',
              background: 'border-emerald-400/20 bg-emerald-400/[0.05]',
              reason: 'The observed change is in the expected direction for this metric.',
              action: 'Verify the result under comparable conditions and check for unintended trade-offs before accepting the change.',
            }
          : {
              label: 'HIGH PRIORITY',
              color: 'text-rose-300',
              background: 'border-rose-400/20 bg-rose-400/[0.05]',
              reason: 'The observed change is opposite to the selected expected direction.',
              action: 'Investigate the code changes, measurement process, and possible causes before proceeding.',
            }

      return (
        <div className={`mt-4 rounded-xl border p-4 ${priority.background}`}>
          <p className={`text-sm font-bold tracking-wide ${priority.color}`}>
            {priority.label}
          </p>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Reason
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              {priority.reason}
            </p>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Recommended action
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              {priority.action}
            </p>
          </div>
        </div>
      )
    })()
  ) : (
    <div className="mt-4 rounded-lg border border-slate-800 p-4">
      <p className="text-sm font-medium text-slate-200">
        Assessment unavailable
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Save an empirical study first to calculate its investigation priority.
      </p>
      <button
        className={`${primary} mt-4`}
        onClick={() => onNavigate('Empirical Study Lab')}
      >
        Open Empirical Study Lab <ArrowRight size={14} />
      </button>
    </div>
  )}
</section>

          <section className={`${panel} mt-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.15em] text-amber-300">DECISION GUARDRAILS</p><h2 className="mt-2 text-base font-semibold text-white">Evidence quality checklist</h2><p className="mt-1 text-xs text-slate-500">Use these checks before converting a measured change into an engineering decision.</p></div><ShieldCheck size={20} className="text-amber-300" /></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{[{title:'Comparable baseline and comparison',detail:'Check that both values use the same metric definition and collection method.',ready:Boolean(latestStudy && latestStudy.before !== undefined && latestStudy.after !== undefined)},{title:'Explicit hypothesis',detail:'Record the expected direction and the reason for expecting it.',ready:Boolean(latestStudy && latestStudy.hypothesis && latestStudy.hypothesis.trim())},{title:'Operational conditions documented',detail:'Confirm versions, workload, environment, and observation window are comparable.',ready:false},{title:'Repeatability checked',detail:'Repeat the measurement or inspect another sample before generalizing.',ready:false}].map((item) => <div key={item.title} className="flex gap-3 rounded-lg border border-white/[0.07] p-3"><span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${item.ready ? 'bg-emerald-400/10 text-emerald-300' : 'bg-amber-400/10 text-amber-300'}`}>{item.ready ? '✓' : '!'}</span><div><p className="text-xs font-semibold text-slate-200">{item.title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{item.detail}</p><p className={`mt-2 text-[10px] font-semibold uppercase tracking-wider ${item.ready ? 'text-emerald-300' : 'text-amber-300'}`}>{item.ready ? 'Data recorded' : 'Verify manually'}</p></div></div>)}</div>
          </section>

          <div className="mt-5 rounded-lg border border-amber-400/15 bg-amber-400/[0.05] p-4 text-xs leading-5 text-amber-200">
            These recommendations are rule-based guidance, not predictions from a trained AI model. A before-and-after comparison alone does not establish causation or statistical significance.
          </div>
        </>
      )
    })()}
  </>


      break
    
case 'Repositories':
  content = <>
    {pageHeading(
      'Track registered projects and review their latest software quality metrics.',
      GitBranch,
    )}

    {(() => { const analyzedRepositories = repositories.filter((repo) => analysisHistory.some((entry) => entry.repository === repo)).length; const repositoryLatestScores = repositories.map((repo) => analysisHistory.find((entry) => entry.repository === repo)?.score).filter((value): value is number => typeof value === 'number'); const meanScore = repositoryLatestScores.length ? Math.round(repositoryLatestScores.reduce((sum, score) => sum + score, 0) / repositoryLatestScores.length) : null; return <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{[{label:'Registered projects',value:repositories.length,detail:'Saved',tone:'text-white'},{label:'Projects with analysis',value:`${analyzedRepositories}/${repositories.length}`,detail:'At least one saved run',tone:'text-blue-300'},{label:'Total analysis runs',value:analysisHistory.length,detail:'Across all repositories',tone:'text-cyan-300'},{label:'Mean latest score',value:meanScore === null ? '—' : `${meanScore}/100`,detail:'Analyzed repositories only',tone:'text-emerald-300'}].map((item) => <div key={item.label} className="rounded-xl border border-white/[0.08] bg-gradient-to-br from-[#101827] to-[#0e1421] p-4"><p className="text-xs text-slate-500">{item.label}</p><p className={`mt-3 text-2xl font-semibold ${item.tone}`}>{item.value}</p><p className="mt-2 text-[10px] text-slate-500">{item.detail}</p></div>)}</div> })()}

    <section className={panel}>
      <h2 className="text-base font-semibold text-white">
        Add a repository
      </h2>

      <p className="mt-1 text-xs text-slate-500">
        Register a GitHub URL, local path, or project name. Analyze pasted
        source code in Software Analyzer to populate its metrics.
      </p>

      <form
        className="mt-4 flex flex-col gap-3 sm:flex-row"
        onSubmit={async (e) => {
          e.preventDefault()

          const name = repositoryName.trim()

          if (!name) {
            setNotice('Enter a repository URL, path, or project name.')
            return
          }

          if (
            repositories.some(
              (repo) => repo.toLowerCase() === name.toLowerCase(),
            )
          ) {
            setNotice('This repository is already registered.')
            return
          }

          try {
            const saved = await apiRequest<any>('/api/v1/repositories', {
              method: 'POST',
              body: JSON.stringify({
                name,
                url: /^https?:\/\//i.test(name) ? name : '',
                description: 'Registered through the MetricLens workspace.',
              }),
            })
            const savedName = String(saved.name || name)
            setRepositories((items) => items.some((item) => item.toLowerCase() === savedName.toLowerCase()) ? items : [...items, savedName])
            setRepositoryName('')
            setNotice(`Repository saved to backend (ID: ${saved.id}). Git contents are not fetched automatically.`)
          } catch (error) {
            setNotice(error instanceof Error ? `Could not save repository: ${error.message}` : 'Could not save repository to backend.')
          }
        }}
      >
        <input
          className={`${field} mt-0 flex-1`}
          value={repositoryName}
          onChange={(e) => setRepositoryName(e.target.value)}
          placeholder="e.g. https://github.com/user/project"
        />

        <button className={primary} type="submit">
          <Plus size={15} />
          Add repository
        </button>
      </form>

      <input
        className={`${field} mt-4`}
        value={repositorySearch}
        onChange={(e) => setRepositorySearch(e.target.value)}
        placeholder="Search repositories..."
      />

      <div className="mt-5 space-y-4">
        {repositories
          .filter((repo) =>
            repo.toLowerCase().includes(repositorySearch.toLowerCase()),
          )
          .map((repo, index) => {
            const repositoryHistory = analysisHistory.filter(
              (entry) => entry.repository === repo,
            )
            const latestAnalysis = repositoryHistory[0]
            const isGitHubUrl = /^https?:\/\/github\.com\/[^/]+\/[^/]+\/?$/i.test(repo)

            return (
              <div
                key={`${repo}-${index}`}
                className="rounded-xl border border-white/[0.08] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <GitBranch
                      size={18}
                      className="mt-1 shrink-0 text-blue-300"
                    />

                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-white">
                        {repo}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {isGitHubUrl
                          ? 'GitHub repository · source code is not fetched automatically'
                          : 'Registered project or local repository'}
                        {' · '}{repositoryHistory.length} saved {repositoryHistory.length === 1 ? 'analysis' : 'analyses'}
                      </p>
                      {isGitHubUrl && (
                        <a
                          className="mt-2 inline-flex text-xs text-blue-300 hover:text-blue-200"
                          href={repo}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open repository ↗
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    className="text-xs text-slate-500 hover:text-red-300"
                    onClick={() => {
                      if (
                        window.confirm(`Remove "${repo}" from your repository list?`)
                      ) {
                        setRepositories((items) =>
                          items.filter((item) => item !== repo),
                        )

                        if (selectedRepository === repo) {
                          setSelectedRepository('')
                        }

                        setNotice('Repository removed.')
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>

                {latestAnalysis ? (
                  <>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                      {[
                        { label: 'LOC', value: latestAnalysis.loc },
                        { label: 'NLOC', value: latestAnalysis.nloc },
                        {
                          label: 'Complexity',
                          value: latestAnalysis.complexity,
                        },
                        {
                          label: 'Maintainability',
                          value: `${latestAnalysis.score}/100`,
                        },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-lg border border-white/[0.06] bg-slate-900/60 p-3"
                        >
                          <p className="text-xs text-slate-500">
                            {metric.label}
                          </p>
                          <p className="mt-2 text-xl font-semibold text-white">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      Last analyzed: {latestAnalysis.date}
                    </p>
                  </>
                ) : (
                  <div className="mt-4 rounded-lg border border-dashed border-slate-700 p-4">
                    <p className="text-sm text-slate-300">
                      No analysis results recorded for this repository yet.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Open Software Analyzer, select this repository, and
                      analyze a source-code snippet.
                    </p>
                  </div>
                )}

                <button
                  className={`${secondary} mt-4`}
                  onClick={() => {
                    setSelectedRepository(repo)
                    setNotice(`Selected repository: ${repo}`)
                    onNavigate('Software Analyzer')
                  }}
                >
                  <Code2 size={15} />
                  Analyze Repository
                </button>
              </div>
            )
          })}

        {repositories.filter((repo) =>
          repo.toLowerCase().includes(repositorySearch.toLowerCase()),
        ).length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-700 p-6 text-center">
            <GitBranch className="mx-auto text-slate-500" size={24} />
            <p className="mt-3 text-sm text-slate-300">
              {repositories.length === 0
                ? 'No repositories registered yet.'
                : 'No repositories match your search.'}
            </p>
          </div>
        )}
      </div>
    </section>

    {noticeBox()}
  </>
  break


    
case 'Reports':
  content = <>
    {pageHeading(
      'Generate a consolidated report covering software metrics, repositories, and empirical study findings.',
      FileText,
    )}

    <section className={panel}>
      <h2 className="text-base font-semibold text-white">
        Report builder
      </h2>

      <p className="mt-1 text-xs text-slate-500">
        Generate a downloadable summary using the data currently available
        in your MetricLens workspace.
      </p>

      <label className={`${label} mt-4`}>
        Report title
        <input
          className={field}
          value={reportTitle}
          onChange={(e) => setReportTitle(e.target.value)}
          placeholder="MetricLens Software Metrics Report"
        />
      </label>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            title: 'Registered repositories',
            value: repositories.length,
          },
          {
            title: 'Source analyses',
            value: analysisHistory.length,
          },
          {
            title: 'Saved empirical studies',
            value: savedStudies.length,
          },
          {
            title: 'Latest maintainability',
            value: analysis
              ? `${maintainabilityScore ?? 0}/100`
              : 'N/A',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-4"
          >
            <p className="text-xs text-slate-500">{item.title}</p>
            <p className="mt-3 text-xl font-semibold text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold text-slate-300">Customize report sections</p><p className="mt-1 text-[10px] text-slate-500">Choose which sections appear in the downloadable text report.</p></div><button className="text-[10px] font-medium text-blue-300 hover:text-blue-200" onClick={() => setReportSections(['metadata', 'gqm', 'analysis', 'repositories', 'studies', 'decisions', 'limitations'])}>Select all</button></div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[{id:'metadata',label:'Report metadata'},{id:'gqm',label:'GQM configuration'},{id:'analysis',label:'Source-code analysis'},{id:'repositories',label:'Repository metrics'},{id:'studies',label:'Empirical studies'},{id:'decisions',label:'Decision summary'},{id:'limitations',label:'Methodology and limitations'}].map((section) => <label key={section.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.06] px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.025]"><input type="checkbox" className="accent-blue-500" checked={reportSections.includes(section.id)} onChange={(event) => setReportSections((current) => event.target.checked ? [...current, section.id] : current.filter((item) => item !== section.id))}/>{section.label}</label>)}</div>
      </div>

      <div className="mt-5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-4">
        <p className="text-xs font-semibold text-slate-300">
          Report contents
        </p>

        <ul className="mt-3 space-y-2 text-xs text-slate-400">
          {[
            { id: 'metadata', label: 'Report metadata and backend connectivity' },
            { id: 'gqm', label: 'Current GQM measurement configuration' },
            { id: 'analysis', label: 'Latest source-code analysis and maintainability assessment' },
            { id: 'repositories', label: 'Registered repositories and their latest available metrics' },
            { id: 'studies', label: 'Saved empirical studies, metric changes, and conclusions' },
            { id: 'decisions', label: 'Rule-based Decision Intelligence recommendations' },
            { id: 'limitations', label: 'Methodology limitations and interpretation notes' },
          ].filter((item) => reportSections.includes(item.id)).map((item) => (
            <li key={item.id} className="flex gap-2">
              <CheckCircle2
                size={14}
                className="shrink-0 text-emerald-300"
              />
              {item.label}
            </li>
          ))}
        </ul>
        {reportSections.length === 0 && <p className="mt-3 text-xs text-amber-300">No sections selected. Choose at least one section before downloading a report.</p>}
      </div>

      
<div className={`${panel} mt-5`}>
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h3 className="text-sm font-semibold text-white">
        Report Preview
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Review the available project information before exporting.
      </p>
    </div>

    <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
      Live preview
    </span>
  </div>

  <div className="mt-4 rounded-lg border border-white/[0.07] bg-slate-950/60 p-4">
    <h4 className="break-words text-base font-semibold text-white">
      {reportTitle.trim() || 'MetricLens Software Metrics Report'}
    </h4>

    <p className="mt-1 text-xs text-slate-500">
      Generated: {new Date().toLocaleString()}
    </p>

    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[
        { label: 'Repositories', value: repositories.length },
        { label: 'Analyses', value: analysisHistory.length },
        { label: 'Empirical studies', value: savedStudies.length },
        {
          label: 'Maintainability',
          value: analysis
            ? `${maintainabilityScore ?? 0}/100`
            : 'N/A',
        },
      ].map((item) => (
        <div
          key={item.label}
          className="rounded-lg border border-white/[0.06] p-3"
        >
          <p className="text-xs text-slate-500">{item.label}</p>
          <p className="mt-2 text-lg font-semibold text-white">
            {item.value}
          </p>
        </div>
      ))}
    </div>

    <div className="mt-4 space-y-3 text-sm">
      <div className="border-t border-white/[0.07] pt-3">
        <p className="font-medium text-slate-200">
          GQM Measurement Configuration
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Goal: {goal || 'Not configured'}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Question: {question || 'Not configured'}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Metric: {metricName || 'Not configured'}
          {metricUnit ? ` (${metricUnit})` : ''}
        </p>
      </div>

      <div className="border-t border-white/[0.07] pt-3">
        <p className="font-medium text-slate-200">
          Latest Source Analysis
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {analysis
            ? `LOC: ${analysis.loc} · NLOC: ${analysis.nloc} · Complexity: ${analysis.complexity} · Functions: ${analysis.functions}`
            : 'No source analysis available.'}
        </p>
      </div>

      <div className="border-t border-white/[0.07] pt-3">
        <p className="font-medium text-slate-200">
          Empirical Study Findings
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {savedStudies.length > 0
            ? `${savedStudies.length} saved study/studies available for inclusion in the report.`
            : 'No saved empirical studies available.'}
        </p>
      </div>
    </div>

    <p className="mt-4 text-xs leading-5 text-slate-500">
      Preview of selected report information. The downloaded text
      report contains additional details and methodological limitations.
    </p>
  </div>
</div>



      <div className="mt-5 flex flex-wrap gap-3">
        <button className={primary} disabled={isSavingReport} onClick={() => void saveReportToBackend()}>
          <Database size={15} /> {isSavingReport ? 'Saving report...' : 'Save report record to API'}
        </button>
        <button className={secondary} onClick={downloadReport}>
          <FileText size={15} /> Download consolidated report (.txt)
        </button>
        <button className={secondary} onClick={downloadReproducibilityBundle}>
          <Database size={15} /> Export reproducibility bundle (.json)
        </button>
      </div>

      <section className={`${panel} mt-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Reports saved in backend</h3><p className="mt-1 text-xs text-slate-500">Records returned by GET /api/v1/reports. This API stores report metadata, not PDF files.</p></div><button className={secondary} onClick={() => void loadReportsFromApi()}><RefreshCw size={14} /> Refresh</button></div>
        {apiReports.length === 0 ? <p className="mt-4 text-sm text-slate-500">No report records saved yet.</p> : <div className="mt-4 space-y-3">{apiReports.map((item: any) => <div key={String(item.id)} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-white/[0.07] p-3"><div className="min-w-0"><p className="break-words text-sm font-medium text-white">{item.title}</p><p className="mt-1 text-xs text-slate-500">ID: {item.id} · {item.created_at ? new Date(item.created_at).toLocaleString() : 'Date unavailable'}</p><p className="mt-2 text-xs text-slate-400">{item.summary || 'No summary provided.'}</p></div><button className="text-xs text-rose-300 hover:text-rose-200" onClick={() => void deleteBackendReport(String(item.id))}>Delete record</button></div>)}</div>}
      </section>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        The report uses currently available workspace data. Missing
        measurements are identified as unavailable rather than treated
        as zero. Source-analysis metrics and recommendations are
        heuristic estimates.
      </p>
    </section>

    {noticeBox()}
  </>
  break


    
  
case 'Documentation':
  content = <>
    {pageHeading(
      'Explore the MetricLens workflow, architecture, modules, APIs, and software measurement concepts.',
      BookOpen,
    )}

    {(() => {
      const [docTab, setDocTab] = [
        activeDocTab,
        setActiveDocTab,
      ]

      const documentationTabs = [
        'Workflow',
        'Architecture',
        'Modules',
        'API Reference',
        'Database',
        'Glossary',
      ]

      const workflow = [
        {
          n: '01',
          title: 'Define a measurement goal',
          module: 'Measurement Studio',
          input: 'Quality attribute, purpose, viewpoint, and object.',
          output: 'A clearly defined measurement goal.',
          detail:
            'Define what you want to improve, why the measurement matters, and whose perspective is being considered.',
        },
        {
          n: '02',
          title: 'Connect goals to questions and metrics',
          module: 'GQM Explorer',
          input: 'The measurement goal and its quality attribute.',
          output: 'Questions and measurable indicators.',
          detail:
            'Use the Goal–Question–Metric approach to connect the objective to questions that can be answered using measurable evidence.',
        },
        {
          n: '03',
          title: 'Validate the measurement',
          module: 'Metric Validation',
          input: 'A proposed metric and its intended question.',
          output: 'Validation feedback and warnings.',
          detail:
            'Check whether the selected metric is relevant to the question, whether its unit is appropriate, and whether its limitations are understood.',
        },
        {
          n: '04',
          title: 'Analyze source code',
          module: 'Software Analyzer',
          input: 'A pasted source-code snippet.',
          output: 'LOC, NLOC, comments, complexity, functions, and maintainability estimates.',
          detail:
            'The current browser-based analyzer calculates heuristic structural metrics. Registering a GitHub URL does not automatically download or analyze its repository.',
        },
        {
          n: '05',
          title: 'Design an empirical study',
          module: 'Empirical Study Lab',
          input: 'A study name, metric, baseline value, and comparison value.',
          output: 'A saved before-and-after comparison.',
          detail:
            'Define the metric and the expected direction of change. Compare the recorded values and interpret the result in context.',
        },
        {
          n: '06',
          title: 'Interpret results',
          module: 'Results & Statistics',
          input: 'Saved study records and available analysis results.',
          output: 'Summary indicators and comparisons.',
          detail:
            'Review recorded changes and compare observations. Descriptive changes alone do not establish statistical significance or causation.',
        },
        {
          n: '07',
          title: 'Generate decisions and reports',
          module: 'Decision Intelligence and Reports',
          input: 'Available metrics, study findings, and report configuration.',
          output: 'Recommendations and downloadable text reports.',
          detail:
            'Use rule-based recommendations as decision support. Record the assumptions and limitations that influence the interpretation.',
        },
      ]

      const modules = [
        {
          name: 'Dashboard',
          purpose: 'Provides a starting point for navigating the workspace.',
          input: 'Workspace state and available summaries.',
          output: 'An overview of the application.',
          status: 'Available',
        },
        {
          name: 'Measurement Studio',
          purpose: 'Captures measurement goals and their supporting GQM details.',
          input: 'Goal, viewpoint, purpose, question, and metric.',
          output: 'A structured measurement configuration.',
          status: 'Available',
        },
        {
          name: 'GQM Explorer',
          purpose: 'Explains the relationship between a goal, question, and metric.',
          input: 'Measurement configuration.',
          output: 'A traceable GQM representation.',
          status: 'Available',
        },
        {
          name: 'Metric Validation',
          purpose: 'Checks metric suitability using validation rules.',
          input: 'Metric definitions and relevant measurement details.',
          output: 'Validation feedback.',
          status: 'Available',
        },
        {
          name: 'Software Analyzer',
          purpose: 'Calculates basic source-code metrics and heuristic maintainability estimates.',
          input: 'Pasted source code.',
          output: 'LOC, NLOC, comments, complexity, function count, score, and insights.',
          status: 'Available',
        },
        {
          name: 'Empirical Study Lab',
          purpose: 'Records and compares baseline and comparison measurements.',
          input: 'Study configuration and before-and-after values.',
          output: 'A saved study and a comparison conclusion.',
          status: 'Available',
        },
        {
          name: 'Results & Statistics',
          purpose: 'Summarizes saved study observations and available analysis results.',
          input: 'Saved study records and analysis history.',
          output: 'Summary indicators and comparisons.',
          status: 'Available',
        },
        {
          name: 'Decision Intelligence',
          purpose: 'Provides rule-based interpretations and recommendations.',
          input: 'Available measurements and study comparisons.',
          output: 'Recommendations, evidence assessments, and priorities.',
          status: 'Available',
        },
        {
          name: 'Repositories',
          purpose: 'Registers projects and associates source-code analyses with them.',
          input: 'A repository URL, local path, or project name.',
          output: 'Repository records and associated analysis history.',
          status: 'Available',
        },
        {
          name: 'Reports',
          purpose: 'Exports a readable summary of available measurement information.',
          input: 'Report title, GQM details, backend status, and latest analysis.',
          output: 'A downloadable text report.',
          status: 'Available',
        },
      ]

      const glossary = [
        {
          term: 'GQM',
          full: 'Goal–Question–Metric',
          definition:
            'A measurement approach that starts with a goal, derives questions that help evaluate the goal, and identifies metrics that answer those questions.',
          example:
            'Goal: Improve maintainability. Question: Is the code becoming more complex? Metric: Estimated cyclomatic complexity.',
        },
        {
          term: 'LOC',
          full: 'Lines of Code',
          definition:
            'The number of source-code lines counted by the analyzer. The precise counting rule depends on the implementation.',
          example:
            'A source snippet containing 50 counted lines has an LOC value of 50.',
        },
        {
          term: 'NLOC',
          full: 'Non-comment Lines of Code',
          definition:
            'The number of lines classified as non-comment code by the analyzer.',
          example:
            'If the analyzer counts 50 total lines and 5 comment lines, NLOC may be 45, depending on its counting rules.',
        },
        {
          term: 'Cyclomatic Complexity',
          full: 'Structural complexity estimate',
          definition:
            'A measure associated with the number of independent paths through a program. MetricLens currently provides a heuristic estimate rather than a complete parser-based measurement.',
          example:
            'Additional conditional branches can increase the estimated complexity.',
        },
        {
          term: 'Maintainability Score',
          full: 'Heuristic score out of 100',
          definition:
            'A custom score calculated from structural indicators and application-defined rules. It is not a standardized maintainability index.',
          example:
            'A score of 90/100 indicates a high score under the current rules, not a guarantee of software quality.',
        },
        {
          term: 'Baseline',
          full: 'Reference measurement',
          definition:
            'The initial value used as a comparison point in a study.',
          example:
            'Complexity before refactoring: 12.',
        },
        {
          term: 'Comparison Value',
          full: 'Follow-up measurement',
          definition:
            'The value compared with the baseline to examine a possible change.',
          example:
            'Complexity after refactoring: 8.',
        },
        {
          term: 'Empirical Study',
          full: 'Evidence-based investigation',
          definition:
            'A structured investigation that collects or compares observations to examine a research question or hypothesis.',
          example:
            'Compare code complexity before and after a refactoring change.',
        },
      ]

      const apiGroups = [
        {
          title: 'Health',
          items: [
            ['GET', '/api/v1/health', 'Check backend availability.'],
          ],
        },
        {
          title: 'Goals and GQM',
          items: [
            ['POST', '/api/v1/goals', 'Create a measurement goal.'],
            ['GET', '/api/v1/goals', 'Retrieve measurement goals.'],
            ['POST', '/api/v1/ggm/generate', 'Request GQM generation.'],
          ],
        },
        {
          title: 'Validation and repositories',
          items: [
            ['POST', '/api/v1/validation/check', 'Request metric validation.'],
            ['POST', '/api/v1/repositories/inspect', 'Request repository inspection.'],
            ['GET', '/api/v1/repositories', 'Retrieve repository records.'],
          ],
        },
        {
          title: 'Studies and analysis',
          items: [
            ['POST', '/api/v1/studies', 'Create a study.'],
            ['GET', '/api/v1/studies', 'Retrieve study records.'],
            ['POST', '/api/v1/analyses', 'Request a source analysis.'],
            ['GET', '/api/v1/analyses/{id}', 'Retrieve an analysis.'],
          ],
        },
        {
          title: 'Results and reports',
          items: [
            ['GET', '/api/v1/analyses/{id}/observations', 'Retrieve metric observations.'],
            ['GET', '/api/v1/analyses/{id}/statistics', 'Retrieve available statistics.'],
            ['POST', '/api/v1/reports', 'Request report generation.'],
          ],
        },
      ]

      const architecture = [
        {
          title: 'Presentation layer',
          tech: 'React + TypeScript + Vite',
          detail:
            'Renders the dashboard, measurement forms, analysis interface, study workflow, results, and reports.',
        },
        {
          title: 'API layer',
          tech: 'FastAPI + Python',
          detail:
            'Provides HTTP endpoints for supported backend operations and returns structured responses.',
        },
        {
          title: 'Persistence layer',
          tech: 'SQLite + SQLModel',
          detail:
            'Stores data for the database models and API operations that have been implemented.',
        },
        {
          title: 'Analysis layer',
          tech: 'Browser-side heuristics and available backend services',
          detail:
            'The current source analyzer runs in the browser. More advanced repository and statistical services should only be described as operational when their implementations are connected.',
        },
      ]

      return <>
        <div className={`${panel} mb-5`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                MetricLens Knowledge Center
              </span>
              <h2 className="mt-4 text-xl font-semibold text-white">
                Understand the system. Follow the evidence.
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                An interactive guide to software measurement, the GQM
                workflow, system architecture, APIs, and the current
                implementation.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
              <p className="text-xs text-slate-500">Platform workflow</p>
              <p className="mt-2 text-lg font-semibold text-white">
                Goal → Evidence → Decision
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Seven connected stages
              </p>
            </div>
          </div>
        </div>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
          {documentationTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setDocTab(tab)}
              className={`shrink-0 rounded-lg border px-4 py-2 text-xs font-medium transition ${
                docTab === tab
                  ? 'border-blue-400/40 bg-blue-500/15 text-blue-300'
                  : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {docTab === 'Workflow' && (
          <div className="space-y-3">
            <div className={`${panel} mb-4`}>
              <h3 className="text-sm font-semibold text-white">
                End-to-end measurement workflow
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Follow the sequence below to move from a measurement
                objective to an interpretable report.
              </p>
            </div>

            {workflow.map((item, index) => (
              <section key={item.n} className={panel}>
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/10 text-sm font-bold text-blue-300">
                    {item.n}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <span className="rounded-md bg-white/[0.05] px-2 py-1 text-[10px] text-slate-400">
                        {item.module}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      {item.detail}
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-white/[0.06] bg-black/10 p-3">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Input
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-300">
                          {item.input}
                        </p>
                      </div>
                      <div className="rounded-lg border border-white/[0.06] bg-black/10 p-3">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">
                          Expected output
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-300">
                          {item.output}
                        </p>
                      </div>
                    </div>
                    {index < workflow.length - 1 && (
                      <p className="mt-3 text-xs text-blue-300">
                        ↓ Next: {workflow[index + 1].title}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}

        {docTab === 'Architecture' && (
          <div className="space-y-4">
            <section className={panel}>
              <h3 className="text-base font-semibold text-white">
                System architecture
              </h3>
              <p className="mt-2 text-xs leading-6 text-slate-400">
                MetricLens separates the user interface, API services,
                persistence, and measurement logic.
              </p>
              <div className="mt-5 space-y-2">
                {architecture.map((layer, index) => (
                  <div key={layer.title}>
                    <div className="rounded-xl border border-blue-400/15 bg-blue-400/[0.04] p-4">
                      <p className="text-xs font-semibold text-blue-300">
                        {index + 1}. {layer.title}
                      </p>
                      <p className="mt-2 text-sm font-medium text-white">
                        {layer.tech}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-400">
                        {layer.detail}
                      </p>
                    </div>
                    {index < architecture.length - 1 && (
                      <div className="py-2 text-center text-blue-300">↓</div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className={panel}>
              <h3 className="text-sm font-semibold text-white">
                Typical request lifecycle
              </h3>
              <ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-5 text-slate-400">
                <li>The user enters information in the React interface.</li>
                <li>The frontend sends an HTTP request when that operation is connected to the API.</li>
                <li>FastAPI validates and processes the request.</li>
                <li>SQLModel interacts with SQLite when persistence is implemented for that operation.</li>
                <li>The backend returns a response that the frontend can display.</li>
              </ol>
              <p className="mt-4 text-xs leading-5 text-amber-300">
                Not every current frontend feature follows this complete
                lifecycle. Some features still use browser state and
                localStorage.
              </p>
            </section>
          </div>
        )}

        {docTab === 'Modules' && (
          <div className="space-y-3">
            {modules.map((item) => (
              <details key={item.name} className={`${panel} group`}>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-white">
                    {item.name}
                  </span>
                  <span className={`rounded-md px-2 py-1 text-[10px] ${
                    item.status === 'Available'
                      ? 'bg-emerald-400/10 text-emerald-300'
                      : 'bg-amber-400/10 text-amber-300'
                  }`}>
                    {item.status}
                  </span>
                </summary>
                <div className="mt-4 border-t border-white/[0.07] pt-4">
                  <p className="text-xs leading-5 text-slate-400">
                    {item.purpose}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-white/[0.03] p-3">
                      <p className="text-[10px] uppercase text-slate-500">
                        Input
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-300">
                        {item.input}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/[0.03] p-3">
                      <p className="text-[10px] uppercase text-slate-500">
                        Output
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-300">
                        {item.output}
                      </p>
                    </div>
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}

        {docTab === 'API Reference' && (
          <div className="space-y-4">
            <section className={panel}>
              <h3 className="text-base font-semibold text-white">
                Backend API reference
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                These are the intended endpoint groups for the MetricLens
                architecture. Confirm each route in the running FastAPI
                application before treating it as available.
              </p>
            </section>
            {apiGroups.map((group) => (
              <section key={group.title} className={panel}>
                <h3 className="text-sm font-semibold text-white">
                  {group.title}
                </h3>
                <div className="mt-3 space-y-2">
                  {group.items.map(([method, path, description]) => (
                    <div
                      key={`${method}-${path}`}
                      className="rounded-lg border border-white/[0.06] bg-black/10 p-3"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded px-2 py-1 text-[10px] font-bold ${
                          method === 'GET'
                            ? 'bg-emerald-400/10 text-emerald-300'
                            : 'bg-blue-400/10 text-blue-300'
                        }`}>
                          {method}
                        </span>
                        <code className="break-all text-xs text-slate-200">
                          {path}
                        </code>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        {description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
            <section className={panel}>
              <h3 className="text-sm font-semibold text-white">
                Verify live endpoints
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Open the FastAPI interactive documentation on your local
                backend to inspect the routes actually registered by the
                application.
              </p>
              <a
                href="http://127.0.0.1:8000/docs"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex rounded-lg border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-medium text-blue-300 hover:bg-blue-400/15"
              >
                Open local API documentation ↗
              </a>
            </section>
          </div>
        )}

        {docTab === 'Database' && (
          <div className="space-y-4">
            <section className={panel}>
              <h3 className="text-base font-semibold text-white">
                Data model and persistence
              </h3>
              <p className="mt-2 text-xs leading-6 text-slate-400">
                The intended design separates measurement goals, GQM
                relationships, metric definitions, validation records,
                repositories, studies, analysis observations, findings,
                and report artifacts.
              </p>
            </section>
            {[
              {
                title: 'Goal and GQM data',
                tables: 'goals · gqm_plans · questions',
                detail: 'Represents measurement objectives and their questions.',
              },
              {
                title: 'Metric definitions and validation',
                tables: 'metric_definitions · goal_metric_mappings · validation_results',
                detail: 'Connects metrics to questions and records validation feedback.',
              },
              {
                title: 'Repository management',
                tables: 'repositories · repository_snapshots',
                detail: 'Represents registered repositories and version snapshots in the proposed design.',
              },
              {
                title: 'Empirical studies and observations',
                tables: 'studies · study_snapshots · analysis_runs · metric_observations · analysis_findings',
                detail: 'Organizes study configurations, analysis runs, measured values, and findings.',
              },
              {
                title: 'Reports and reproducibility',
                tables: 'report_artifacts',
                detail: 'Represents generated reports and associated metadata.',
              },
            ].map((item) => (
              <section key={item.title} className={panel}>
                <h3 className="text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 break-words font-mono text-xs leading-5 text-blue-300">
                  {item.tables}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {item.detail}
                </p>
              </section>
            ))}
            <div className="rounded-lg border border-amber-400/15 bg-amber-400/[0.05] p-4">
              <p className="text-xs font-semibold text-amber-300">
                Schema implementation note
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                This is the logical data model from the architecture design.
                It does not mean every listed table currently exists in
                metriclens.db. Check the backend SQLModel definitions and
                database schema to verify the implemented tables.
              </p>
            </div>
          </div>
        )}

        {docTab === 'Glossary' && (
          <div className="space-y-3">
            {glossary.map((item) => (
              <details key={item.term} className={`${panel} group`}>
                <summary className="cursor-pointer list-none">
                  <p className="text-sm font-semibold text-white">
                    {item.term}
                  </p>
                  <p className="mt-1 text-xs text-blue-300">{item.full}</p>
                </summary>
                <div className="mt-4 border-t border-white/[0.07] pt-4">
                  <p className="text-xs leading-6 text-slate-400">
                    {item.definition}
                  </p>
                  <div className="mt-3 rounded-lg border border-blue-400/10 bg-blue-400/[0.04] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                      Example
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-300">
                      {item.example}
                    </p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}

        <section className={`${panel} mt-5`}>
          <h3 className="text-sm font-semibold text-white">
            Interpretation and reproducibility
          </h3>
          <div className="mt-3 space-y-3 text-xs leading-6 text-slate-400">
            <p>
              <strong className="text-slate-200">Heuristic metrics:</strong>{' '}
              Source-code estimates and the maintainability score depend on
              the analyzer's rules. They should not be presented as
              standardized measurements.
            </p>
            <p>
              <strong className="text-slate-200">Study conclusions:</strong>{' '}
              A change between baseline and comparison values does not, by
              itself, prove that a change caused the observed result.
            </p>
            <p>
              <strong className="text-slate-200">Reproducibility:</strong>{' '}
              Record the source, metric definition, units, measurement
              conditions, comparison values, assumptions, and limitations
              when documenting a study.
            </p>
            <p>
              <strong className="text-slate-200">Data persistence:</strong>{' '}
              Some frontend features use browser localStorage. Clearing
              browser data can remove locally stored records.
            </p>
          </div>
        </section>
      </>
    })()}

    {/* Additional Documentation Popup Button */}
<div className="mt-6 rounded-xl border border-blue-400/20 bg-slate-900/70 p-5">
  <h2 className="text-base font-semibold text-white">
    Explore More Documentation
  </h2>

  <p className="mt-2 text-sm text-slate-400">
    Learn more about the complete workflow, implementation,
    and interpretation of results.
  </p>

  <button
    type="button"
    onClick={() => setShowExtraDocs(true)}
    className="mt-4 rounded-lg border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300 hover:bg-blue-500/20"
  >
    Click here to explore more →
  </button>
</div>

{/* Additional Documentation Modal */}
{showExtraDocs && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    onClick={() => setShowExtraDocs(false)}
  >
    <div
      className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-slate-950 p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            MetricLens Knowledge Center
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">
            Additional System Documentation
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowExtraDocs(false)}
          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/10"
        >
          ✕ Close
        </button>
      </div>

      <div className="mt-6 space-y-4">

        {/* Workflow */}
        <section className="rounded-xl border border-white/10 bg-slate-900 p-4">
          <h3 className="font-semibold text-white">
            1. End-to-End System Workflow
          </h3>

          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-400">
            <li>Define a measurement goal using the GQM framework.</li>
            <li>Generate relevant questions and measurable software metrics.</li>
            <li>Validate metric definitions, units, and measurement scales.</li>
            <li>Analyze source code to estimate LOC, NLOC, complexity, functions, and maintainability.</li>
            <li>Compare baseline and post-change measurements in an empirical study.</li>
            <li>Review results and evidence-based, rule-based recommendations.</li>
            <li>Generate a report documenting the findings.</li>
          </ol>
        </section>

        {/* Architecture */}
        <section className="rounded-xl border border-white/10 bg-slate-900 p-4">
          <h3 className="font-semibold text-white">
            2. System Architecture
          </h3>

          <div className="mt-3 space-y-2 text-sm text-slate-400">
            <p><strong className="text-blue-300">Frontend:</strong> React, TypeScript, and Vite provide the user interface.</p>
            <p><strong className="text-blue-300">Backend:</strong> FastAPI exposes API endpoints for supported backend operations.</p>
            <p><strong className="text-blue-300">Database:</strong> SQLite stores data managed by the backend.</p>
            <p><strong className="text-blue-300">Browser storage:</strong> Local storage preserves selected frontend records between sessions.</p>
          </div>
        </section>

        {/* Implementation */}
        <section className="rounded-xl border border-white/10 bg-slate-900 p-4">
          <h3 className="font-semibold text-white">
            3. Main Module Responsibilities
          </h3>

          <div className="mt-3 space-y-3 text-sm text-slate-400">
            <p><strong className="text-white">Measurement Studio:</strong> Define and manage measurement goals.</p>
            <p><strong className="text-white">GQM Explorer:</strong> Connect goals, questions, and metrics.</p>
            <p><strong className="text-white">Metric Validation:</strong> Review metric definitions and suitability.</p>
            <p><strong className="text-white">Software Analyzer:</strong> Estimate source-code metrics using implemented analysis rules.</p>
            <p><strong className="text-white">Empirical Study Lab:</strong> Record and compare baseline and comparison values.</p>
            <p><strong className="text-white">Results & Statistics:</strong> Summarize saved studies and observed changes.</p>
            <p><strong className="text-white">Decision Intelligence:</strong> Present recommendations based on implemented rules.</p>
            <p><strong className="text-white">Repositories:</strong> Manage registered repository entries and any analysis results associated with them.</p>
            <p><strong className="text-white">Reports:</strong> Access available reporting functionality.</p>
          </div>
        </section>

        {/* Interpretation */}
        <section className="rounded-xl border border-white/10 bg-slate-900 p-4">
          <h3 className="font-semibold text-white">
            4. Interpretation and Reproducibility
          </h3>

          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-400">
            <h2> --Available in the current build--</h2>
            <li>Source-code metrics are estimates based on the analyzer's implemented rules.</li>
            <li>Use consistent metric definitions and measurement procedures for meaningful comparisons.</li>
            <li>A before-and-after difference does not, by itself, prove that a change caused the result.</li>
            <li>Record the source, metric, measurement conditions, assumptions, and limitations.</li>
            <li>Some frontend records are stored in browser local storage and may be lost if that data is cleared.</li>
          </ul>
        </section>

      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => setShowExtraDocs(false)}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          Done
        </button>
      </div>
    </div>
  </div>
)}

    {noticeBox()}
   
  </>
  break






    default:
      content = <>{pageHeading('Choose a workspace to continue your software measurement workflow.', Layers3)}<section className={panel}><p className="text-sm text-slate-300">This page is not recognized.</p><button className={`${primary} mt-4`} onClick={() => onNavigate('Dashboard')}>Back to Dashboard</button></section></>
  }

  return <div className="mx-auto min-h-[calc(100vh-76px)] max-w-[1500px] p-5 sm:p-8">
    <div className="mb-4 flex flex-wrap items-center gap-2 text-[10px] text-slate-500"><span className={`h-2 w-2 rounded-full ${backendStatus === 'online' ? 'bg-emerald-400' : backendStatus === 'offline' ? 'bg-red-400' : 'bg-amber-400'}`} /> API {backendStatus} <span className="text-slate-700">/</span> Local workspace session <span className="ml-auto text-slate-600">{analysisHistory.length} analyses · {savedStudies.length} studies · {repositories.length} repositories</span></div>
    <section className="mb-6 rounded-2xl border border-blue-400/10 bg-gradient-to-r from-[#101827] via-[#0e1421] to-[#101322] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.16em] text-blue-300">CONNECTED WORKFLOW</p><h2 className="mt-1 text-sm font-semibold text-white">Continue the evidence pipeline</h2></div><p className="text-[10px] text-slate-500">Go directly to any stage</p></div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {[{label:'1 · Define goal',page:'Measurement Studio',desc:'Specify objective'},{label:'2 · Trace GQM',page:'GQM Explorer',desc:'Connect question + metric'},{label:'3 · Validate',page:'Metric Validation',desc:'Review metric quality'},{label:'4 · Analyze code',page:'Software Analyzer',desc:'Collect source measures'},{label:'5 · Study results',page:'Empirical Study Lab',desc:'Compare observations'}].map((step) => <button key={step.page} onClick={() => onNavigate(step.page)} className={`rounded-lg border p-3 text-left transition ${activePage === step.page ? 'border-blue-400/30 bg-blue-400/[0.08]' : 'border-white/[0.07] bg-slate-950/40 hover:border-blue-400/20 hover:bg-white/[0.03]'}`}><p className={`text-xs font-semibold ${activePage === step.page ? 'text-blue-200' : 'text-slate-200'}`}>{step.label}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{step.desc}</p></button>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.06] pt-3 text-[10px] text-slate-500"><span><span className="text-slate-300">Current focus:</span> {activePage}</span><span><span className="text-slate-300">Latest maintainability:</span> {maintainabilityScore == null ? 'not available' : `${maintainabilityScore}/100`}</span><span><span className="text-slate-300">Selected repository:</span> {selectedRepository || 'Unassigned'}</span></div>
    </section>
    {content}
    <footer className="mt-8 border-t border-white/[0.06] py-5 text-[10px] text-slate-600">MetricLens · Software Measurement & Empirical Investigation · Connected evidence workflow · Heuristic metrics are labelled</footer>
  </div>
}

function App() {
  const [backendStatus, setBackendStatus] =
    useState<BackendStatus>('checking')
  const [activePage, setActivePage] = useState('Dashboard')
  // Shows on each full page load/reload; closing it will not reopen during in-app navigation.
  const [showWelcome, setShowWelcome] = useState(true)
  const [workspaceResetKey, setWorkspaceResetKey] = useState(0)
  const [lastChecked, setLastChecked] = useState('Checking connection')

  async function checkBackend() {
    setBackendStatus('checking')
    setLastChecked('Checking connection')

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/health`)

      if (!response.ok) {
        throw new Error('Backend health check failed')
      }

      const data = await response.json()

      if (data.status !== 'ok') {
        throw new Error('Unexpected health response')
      }

      setBackendStatus('online')
      setLastChecked(
        `Connected to ${data.application} API · ${data.api_version}`,
      )
    } catch {
      setBackendStatus('offline')
      setLastChecked('Unable to reach the backend')
    }
  }

  useEffect(() => {
    void checkBackend()
  }, [])

 function openWorkspace(title: string) {
  setActivePage(title)
}

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[252px] flex-col border-r border-white/[0.07] bg-[#0c111d] lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 ring-1 ring-blue-400/25">
            <Radar size={23} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Metric<span className="text-blue-400">Lens</span>
            </h1>
            <p className="text-[10px] tracking-[0.18em] text-slate-500">
              SOFTWARE INTELLIGENCE
            </p>
          </div>
        </div>

        <div className="border-b border-white/[0.07] p-4">
          <button
            onClick={() => setActivePage('Dashboard')}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 text-left hover:bg-white/[0.05]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-400/10 text-indigo-300">
                <Layers3 size={18} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Main workspace
                </p>
                <p className="text-xs text-slate-500">Local environment</p>
              </div>
            </div>
            <ChevronDown size={15} className="text-slate-500" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {navigation.map((group) => (
            <div key={group.label} className="mb-6">
              <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-600">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = activePage === item.label

                  return (
                    <button
                      key={item.label}
                      onClick={() => openWorkspace(item.label)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] transition ${
                        active
                          ? 'bg-blue-500/10 font-medium text-blue-300 ring-1 ring-blue-400/15'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.07] p-4">
          <div className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.04] p-3">
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-emerald-400'
                    : backendStatus === 'offline'
                      ? 'bg-red-400'
                      : 'animate-pulse bg-amber-400'
                }`}
              />
              <span className="text-xs font-medium text-slate-300">
                {backendStatus === 'online'
                  ? 'Backend connected'
                  : backendStatus === 'offline'
                    ? 'Backend offline'
                    : 'Checking backend'}
              </span>
            </div>
            <p className="text-[10px] leading-relaxed text-slate-500">
              {lastChecked}
            </p>
            <button
              onClick={() => void checkBackend()}
              className="mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-white"
            >
              <RefreshCw size={12} />
              Check connection
            </button>
          </div>

          <p className="mt-4 text-center text-[10px] text-slate-600">
            METRICLENS · DEVELOPMENT BUILD
          </p>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[252px]">
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#090d16]/90 px-5 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / <span className="text-slate-300">{activePage}</span>
            </p>
            <h2 className="mt-1 text-sm font-semibold text-white">
              {activePage}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] px-3 py-2 sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-emerald-400'
                    : backendStatus === 'offline'
                      ? 'bg-red-400'
                      : 'bg-amber-400'
                }`}
              />
              <span className="text-xs text-slate-400">
                {backendStatus === 'online'
                  ? 'API online'
                  : backendStatus === 'offline'
                    ? 'API offline'
                    : 'Connecting'}
              </span>
            </div>

            <button
              onClick={() => void checkBackend()}
              aria-label="Refresh backend connection"
              className="rounded-lg border border-white/[0.08] p-2 text-slate-400 hover:bg-white/[0.05] hover:text-white"
            >
              <RefreshCw size={16} />
            </button>

            <button
              onClick={() => {
                setActivePage('Measurement Studio')
                setWorkspaceResetKey((current) => current + 1)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="flex items-center gap-2 rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-400"
            >
              <Plus size={16} />
              <span>New measurement</span>
            </button>
          </div>
        </header>

        {activePage === 'Dashboard' ? (
            <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
          <section className="relative overflow-hidden rounded-2xl border border-blue-400/15 bg-gradient-to-br from-[#111c32] via-[#10182a] to-[#111322] p-6 sm:p-9">
            <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.08] blur-3xl" />
            <div className="pointer-events-none absolute right-36 top-16 h-40 w-40 rounded-full bg-indigo-500/[0.07] blur-3xl" />

            <div className="relative max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/[0.07] px-3 py-1.5 text-[10px] font-semibold tracking-[0.13em] text-blue-300">
                <Activity size={13} />
                SOFTWARE MEASUREMENT WORKSPACE
              </div>

              <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                Turn software metrics into
                <span className="block text-blue-400">
                  meaningful evidence.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                Define quality goals, connect them to measurable questions,
                analyze source code, and investigate software changes through
                an explainable, reproducible workflow.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => setActivePage('Measurement Studio')}
                  className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-400"
                >
                  <Target size={17} />
                  Start a measurement
                  <ArrowRight size={15} />
                </button>

                <button
                  onClick={() => setActivePage('Empirical Study Lab')}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/[0.07]"
                >
                  <FlaskConical size={17} />
                  Explore empirical studies
                </button>
              </div>
            </div>

            <div className="relative mt-9 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-400/10 text-blue-300">
                  <Target size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-200">Goal-driven</p>
                  <p className="mt-1 text-[11px] text-slate-500">GQM traceability</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-400/10 text-violet-300">
                  <Gauge size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-200">Evidence-based</p>
                  <p className="mt-1 text-[11px] text-slate-500">Measured outcomes</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
                  <Database size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-200">Reproducible</p>
                  <p className="mt-1 text-[11px] text-slate-500">Traceable analyses</p>
                </div>
              </div>
            </div>
          </section>

          {(() => {
            type AnalysisLog = { id?: string; date?: string; repository?: string; loc?: number; nloc?: number; comments?: number; complexity?: number; functions?: number; score?: number }
            type StudyLog = { id?: string; name?: string; metric?: string; date?: string; before?: number; after?: number; change?: number | null; conclusion?: string }
            const analyses = readStoredArray<AnalysisLog>('metriclens-analysis-history')
            const repoList = readStoredArray<string>('metriclens-repositories')
            const studies = readStoredArray<StudyLog>('metriclens-empirical-studies')
            const latestBundle = readLatestAnalysis()
            const latestLog = analyses[0]
            const latest = latestBundle?.analysis ?? (latestLog ? { fileName: 'Latest saved snippet', loc: latestLog.loc ?? 0, nloc: latestLog.nloc ?? 0, comments: latestLog.comments ?? 0, complexity: latestLog.complexity ?? 0, functions: latestLog.functions ?? 0 } : null)
            const latestScore = latestBundle?.score ?? latestLog?.score
            const latestStudy = studies[0]
            const nlocShare = latest && latest.loc ? Math.round((latest.nloc / latest.loc) * 100) : 0
            const commentShare = latest && latest.loc ? Math.round((latest.comments / latest.loc) * 100) : 0
            const recent = [
              ...analyses.slice(0, 3).map((item) => ({ id: `analysis-${item.id ?? item.date}`, kind: 'Source analysis', title: item.repository || 'Unassigned analysis', detail: `${item.loc ?? 0} LOC · complexity ${item.complexity ?? 0} · score ${item.score ?? '—'}/100`, date: item.date || 'Date unavailable', color: 'bg-blue-400' })),
              ...studies.slice(0, 2).map((item) => ({ id: `study-${item.id ?? item.date}`, kind: 'Empirical study', title: item.name || 'Untitled study', detail: `${item.metric || 'Metric'} · ${item.before ?? '—'} → ${item.after ?? '—'}`, date: item.date || 'Date unavailable', color: 'bg-violet-400' })),
            ].slice(0, 4)
            return <section className="mt-6 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0e1421] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.16em] text-cyan-300">LIVE PROJECT PULSE</p><h2 className="mt-2 text-lg font-semibold text-white">Workspace snapshot</h2><p className="mt-1 text-xs text-slate-500">Calculated from saved browser records and the latest analysis.</p></div><span className="rounded-full border border-white/[0.08] px-3 py-1.5 text-[10px] text-slate-400">Live local data</span></div>
                <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{[{label:'Analysis runs',value:analyses.length,sub:'Saved source runs',tone:'text-blue-300'},{label:'Repositories',value:repoList.length,sub:'Registered projects',tone:'text-cyan-300'},{label:'Empirical studies',value:studies.length,sub:'Saved comparisons',tone:'text-violet-300'},{label:'Maintainability',value:latestScore == null ? '—' : `${latestScore}/100`,sub:'Latest available score',tone:'text-emerald-300'}].map((item) => <div key={item.label} className="rounded-xl border border-white/[0.06] bg-slate-950/50 p-3"><p className="text-[10px] text-slate-500">{item.label}</p><p className={`mt-2 text-2xl font-bold ${item.tone}`}>{item.value}</p><p className="mt-1 text-[10px] text-slate-600">{item.sub}</p></div>)}</div>
                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.06] p-4"><h3 className="text-sm font-semibold text-white">Latest code profile</h3><p className="mt-1 text-[10px] text-slate-500">Relative indicators for the latest available run.</p>{latest ? <div className="mt-4 space-y-4">{[{label:'Non-comment lines',value:nlocShare,color:'bg-blue-400',display:`${latest.nloc} / ${latest.loc} LOC`},{label:'Comment lines',value:commentShare,color:'bg-cyan-400',display:`${latest.comments} / ${latest.loc} LOC`},{label:'Complexity level',value:Math.min(100, (latest.complexity || 0) * 8),color:(latest.complexity || 0) > 10 ? 'bg-rose-400' : (latest.complexity || 0) > 5 ? 'bg-amber-400' : 'bg-emerald-400',display:`${latest.complexity} estimated` }].map((metric) => <div key={metric.label}><div className="mb-1 flex items-center justify-between gap-2 text-[10px]"><span className="text-slate-400">{metric.label}</span><span className="text-slate-500">{metric.display}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${metric.color}`} style={{ width: `${Math.max(0, Math.min(100, metric.value))}%` }}/></div></div>)}</div> : <p className="mt-4 text-xs leading-5 text-slate-500">Run a source analysis to populate this profile.</p>}</div>
                  <div className="rounded-xl border border-white/[0.06] p-4"><h3 className="text-sm font-semibold text-white">Latest study outcome</h3>{latestStudy ? <><p className="mt-3 text-sm font-medium text-slate-200">{latestStudy.name || 'Untitled study'}</p><p className="mt-1 text-xs text-slate-500">{latestStudy.metric || 'Metric'} · {latestStudy.date || ''}</p><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-lg bg-slate-950/70 p-3"><p className="text-[10px] text-slate-500">Baseline</p><p className="mt-1 text-xl font-semibold text-white">{latestStudy.before ?? '—'}</p></div><div className="rounded-lg bg-slate-950/70 p-3"><p className="text-[10px] text-slate-500">Comparison</p><p className="mt-1 text-xl font-semibold text-white">{latestStudy.after ?? '—'}</p></div></div><p className="mt-3 text-xs leading-5 text-slate-400">{latestStudy.conclusion || 'No conclusion recorded.'}</p><button onClick={() => setActivePage('Results & Statistics')} className="mt-3 text-xs font-medium text-blue-300 hover:text-blue-200">Explore study results <ArrowRight size={13} className="ml-1 inline"/></button></> : <><p className="mt-3 text-xs leading-5 text-slate-500">No empirical studies have been saved in this browser yet.</p><button onClick={() => setActivePage('Empirical Study Lab')} className="mt-3 text-xs font-medium text-blue-300 hover:text-blue-200">Create first study <ArrowRight size={13} className="ml-1 inline"/></button></>}</div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#0e1421] p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.16em] text-violet-300">ACTIVITY STREAM</p><h2 className="mt-2 text-lg font-semibold text-white">Recent workspace activity</h2></div><Activity size={18} className="text-violet-300"/></div>{recent.length ? <div className="mt-5 space-y-4">{recent.map((item) => <div key={item.id} className="flex gap-3"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.color}`}/><div className="min-w-0 flex-1 border-b border-white/[0.05] pb-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-200">{item.title}</p><span className="text-[10px] text-slate-600">{item.kind}</span></div><p className="mt-1 text-xs leading-5 text-slate-400">{item.detail}</p><p className="mt-1 text-[10px] text-slate-600">{item.date}</p></div></div>)}</div> : <div className="mt-5 rounded-lg border border-dashed border-slate-700 p-5"><p className="text-sm font-medium text-slate-200">Your activity stream is ready</p><p className="mt-2 text-xs leading-5 text-slate-500">Register a repository, run an analysis, or save an empirical study. Saved actions will appear here when you return to Dashboard.</p></div>}<div className="mt-4 flex flex-wrap gap-2"><button onClick={() => setActivePage('Software Analyzer')} className="rounded-lg bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/20"><Code2 size={13} className="mr-1 inline"/> Analyze code</button><button onClick={() => setActivePage('Repositories')} className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.04]">Manage repositories</button></div></div>
            </section>
          })()}

          <section className="mt-8">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                  WORKSPACE OVERVIEW
                </p>
                <h2 className="mt-2 text-lg font-semibold text-white">
                  Your measurement toolkit
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Five connected workspaces. One evidence-driven workflow.
                </p>
              </div>

              <span className="hidden rounded-full border border-white/[0.08] px-3 py-1.5 text-[10px] text-slate-400 sm:block">
                5 workspaces
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {workspaces.map((workspace) => {
                const Icon = workspace.icon

                const iconStyles: Record<string, string> = {
                  blue: 'bg-blue-400/10 text-blue-300 ring-blue-300/10',
                  violet: 'bg-violet-400/10 text-violet-300 ring-violet-300/10',
                  emerald: 'bg-emerald-400/10 text-emerald-300 ring-emerald-300/10',
                  amber: 'bg-amber-400/10 text-amber-300 ring-amber-300/10',
                  cyan: 'bg-cyan-400/10 text-cyan-300 ring-cyan-300/10',
                }

                return (
                  <button
                    key={workspace.number}
                    onClick={() => openWorkspace(
                      workspace.title === 'Quality & Decision Intelligence'
                        ? 'Decision Intelligence'
                        : workspace.title === 'Reports & Reproducibility'
                          ? 'Reports'
                          : workspace.title,
                    )}
                    className="group rounded-xl border border-white/[0.08] bg-[#0e1421] p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-400/25 hover:bg-[#111a2a]"
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${iconStyles[workspace.color]}`}
                      >
                        <Icon size={21} />
                      </div>

                      <span className="text-xs font-medium text-slate-600">
                        {workspace.number}
                      </span>
                    </div>

                    <h3 className="mt-5 text-sm font-semibold text-white">
                      {workspace.title}
                    </h3>

                    <p className="mt-2 min-h-[48px] text-xs leading-6 text-slate-400">
                      {workspace.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {workspace.features.map((feature) => (
                        <span
                          key={feature}
                          className="rounded-md border border-white/[0.06] bg-white/[0.025] px-2 py-1 text-[10px] text-slate-500"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <span className="text-xs text-slate-500">
                        Open workspace
                      </span>
                      <ArrowRight
                        size={15}
                        className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-blue-300"
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div className="rounded-xl border border-white/[0.08] bg-[#0e1421] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-slate-500">
                    GETTING STARTED
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-white">
                    Your first investigation
                  </h2>
                </div>
                <div className="rounded-lg bg-blue-400/10 p-2 text-blue-300">
                  <Workflow size={19} />
                </div>
              </div>

              <p className="mt-3 max-w-xl text-xs leading-6 text-slate-400">
                Start with a quality goal and build an investigation that
                connects questions, measurements, source code, and evidence.
              </p>

              <div className="mt-6 space-y-4">
                {[
                  {
                    number: '01',
                    title: 'Define your goal',
                    detail: 'Specify the quality attribute and viewpoint.',
                    icon: Target,
                  },
                  {
                    number: '02',
                    title: 'Generate your GQM plan',
                    detail: 'Connect the goal to questions and metrics.',
                    icon: Workflow,
                  },
                  {
                    number: '03',
                    title: 'Analyze and investigate',
                    detail: 'Collect measurements and compare evidence.',
                    icon: BarChart3,
                  },
                ].map((step, index) => {
                  const Icon = step.icon

                  return (
                    <div key={step.number} className="flex gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-slate-400">
                        <Icon size={17} />
                      </div>

                      <div className="flex-1 border-b border-white/[0.05] pb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-600">
                            {step.number}
                          </span>
                          <h3 className="text-xs font-medium text-slate-200">
                            {step.title}
                          </h3>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {step.detail}
                        </p>
                      </div>

                      {index < 2 && (
                        <div className="hidden text-slate-700 sm:block">
                          <ArrowDownRight size={14} />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <button
                onClick={() => setActivePage('Measurement Studio')}
                className="mt-2 flex items-center gap-2 text-xs font-medium text-blue-300 hover:text-blue-200"
              >
                Begin with a measurement goal
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0e1421] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-slate-500">
                    SYSTEM STATUS
                  </p>
                  <h2 className="mt-2 text-base font-semibold text-white">
                    Development environment
                  </h2>
                </div>
                <Activity size={19} className="text-slate-500" />
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-400/10 p-2 text-blue-300">
                      <Workflow size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200">
                        MetricLens API
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        FastAPI · Port 8000
                      </p>
                    </div>
                  </div>

                  <span
                    className={`flex items-center gap-1.5 text-[10px] ${
                      backendStatus === 'online'
                        ? 'text-emerald-400'
                        : backendStatus === 'offline'
                          ? 'text-red-400'
                          : 'text-amber-400'
                    }`}
                  >
                    {backendStatus === 'online' ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <Activity size={13} />
                    )}
                    {backendStatus === 'online'
                      ? 'Connected'
                      : backendStatus === 'offline'
                        ? 'Offline'
                        : 'Checking'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-violet-400/10 p-2 text-violet-300">
                      <Code2 size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200">
                        React frontend
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Vite · Port 5173
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                    <CheckCircle2 size={13} />
                    Running
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-300">
                      <Database size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200">
                        SQLite database
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Persistence layer
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    Browser storage available
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-amber-400/10 p-2 text-amber-300">
                      <Gauge size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200">
                        Analysis engine
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Repository metrics
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    Heuristic metrics ready
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="flex items-start gap-2">
                  <CircleHelp
                    size={15}
                    className="mt-0.5 shrink-0 text-slate-500"
                  />
                  <p className="text-[10px] leading-5 text-slate-500">
                    Live summaries and recent activity are shown in the workspace pulse above.
                  </p>
                </div>
              </div>

              <button
                onClick={() => void checkBackend()}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2.5 text-xs text-slate-300 hover:bg-white/[0.04]"
              >
                <RefreshCw size={13} />
                Refresh system status
                <ArrowUpRight size={13} className="ml-auto text-slate-500" />
              </button>
            </div>
          </section>

          <footer className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] py-5 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p>MetricLens · Software Measurement & Empirical Investigation</p>
            <p>Connected measurement workflow · Heuristic metrics clearly labelled</p>
          </footer>
        </div>
        ) : (
          <WorkspacePage
            key={workspaceResetKey}
            activePage={activePage}
            onNavigate={setActivePage}
            backendStatus={backendStatus}
          />
        )}
      </main>
      {showWelcome && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowWelcome(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="metriclens-welcome-title"
            className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-blue-300/20 bg-[#0c1424] shadow-[0_25px_100px_rgba(0,0,0,0.65)]"
          >
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />

            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              aria-label="Close welcome message"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xl leading-none text-slate-400 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
            >
              ×
            </button>

            <div className="relative p-6 sm:p-9">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-300/20 bg-gradient-to-br from-blue-400/20 to-violet-400/10 text-blue-200 shadow-lg shadow-blue-950/30">
                <Radar size={28} />
              </div>

              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                WELCOME TO METRICLENS
              </div>

              <h2
                id="metriclens-welcome-title"
                className="max-w-md text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl"
              >
                Make every software metric
                <span className="block bg-gradient-to-r from-blue-300 to-violet-300 bg-clip-text text-transparent">
                  tell a clearer story.
                </span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
                New to MetricLens, unsure where to begin, or stuck at a step? The
                Documentation Centre explains the workflow and each module—from
                defining a GQM goal and validating metrics to analysing code,
                exploring study results, and preparing reports.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { number: '01', title: 'Learn the workflow', detail: 'Follow the steps in order.' },
                  { number: '02', title: 'Explore modules', detail: 'Know what each tool does.' },
                  { number: '03', title: 'Find your way', detail: 'Return when you need help.' },
                ].map((item) => (
                  <div
                    key={item.number}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3"
                  >
                    <p className="text-[10px] font-semibold tracking-[0.12em] text-blue-300">
                      {item.number}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-100">{item.title}</p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setShowWelcome(false)}
                  className="rounded-xl border border-white/[0.10] px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                >
                  Maybe later
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowWelcome(false)
                    setActivePage('Documentation')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:from-blue-400 hover:to-indigo-400 focus:outline-none focus:ring-2 focus:ring-blue-300/60"
                >
                  <BookOpen size={16} />
                  Explore Documentation
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>
              <p className="mt-5 text-center text-[10px] leading-5 text-slate-600">
                This welcome appears when you reload the app. Close it to continue, or open Documentation whenever you need guidance.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
