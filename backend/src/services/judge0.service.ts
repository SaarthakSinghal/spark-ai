import { env } from "../config/env.js"

export interface Judge0SubmissionResponse {
  id: number
  status_id: number
  status: { id: number; description: string }
  compile_output: string | null
  run_output: string | null
  runtime_error: string | null
  stdout: string | null
  stderr: string | null
  exit_code: number | null
  cpu_time: string
  memory: number
}

export interface EvaluationResult {
  passed: boolean
  score: number
  totalTests: number
  passedTests: number
  output: string
  compileError?: string
  runtimeError?: string
}

export const judge0Service = {
  async submitCode(language_id: number, source_code: string, stdin = ""): Promise<Judge0SubmissionResponse> {
    const response = await fetch(`${env.JUDGE0_API_URL}/submissions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(env.JUDGE0_API_KEY && { "X-Auth-Token": env.JUDGE0_API_KEY }),
      },
      body: JSON.stringify({
        language_id,
        source_code,
        stdin,
      }),
    })

    if (!response.ok) {
      throw new Error("Judge0 submission failed")
    }

    const data = await response.json()
    return data
  },

  async getSubmission(submissionId: number): Promise<Judge0SubmissionResponse> {
    const response = await fetch(`${env.JUDGE0_API_URL}/submissions/${submissionId}?base64_encoded=false`, {
      headers: env.JUDGE0_API_KEY ? { "X-Auth-Token": env.JUDGE0_API_KEY } : {},
    })

    if (!response.ok) {
      throw new Error("Failed to fetch submission")
    }

    return response.json()
  },

  async evaluateCode(
    language_id: number,
    source_code: string,
    testCases: Array<{ input: string; expectedOutput: string }>,
  ): Promise<EvaluationResult> {
    let passedTests = 0
    const results = []

    for (const testCase of testCases) {
      try {
        const submission = await this.submitCode(language_id, source_code, testCase.input)

        // Poll for result
        let result = submission
        let attempts = 0
        while ((result.status_id === 1 || result.status_id === 2) && attempts < 10) {
          await new Promise((resolve) => setTimeout(resolve, 500))
          result = await this.getSubmission(result.id)
          attempts++
        }

        const output = (result.stdout || "").trim()
        const expected = testCase.expectedOutput.trim()
        const passed = output === expected

        if (passed) passedTests++

        results.push({
          testCase: testCase.input,
          passed,
          output,
          expected,
          error: result.stderr || result.compile_output,
        })
      } catch (err) {
        results.push({
          testCase: testCase.input,
          passed: false,
          output: "",
          expected: testCase.expectedOutput,
          error: "Evaluation error",
        })
      }
    }

    const totalTests = testCases.length
    const score = (passedTests / totalTests) * 100

    return {
      passed: passedTests === totalTests,
      score,
      totalTests,
      passedTests,
      output: JSON.stringify(results, null, 2),
    }
  },

  // Language ID reference
  languageIds: {
    C: 50,
    "C++": 54,
    Java: 62,
    Python: 71,
    JavaScript: 63,
    TypeScript: 74,
    Go: 60,
    Rust: 73,
  } as Record<string, number>,
}
