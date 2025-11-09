import { judge0Service } from "../services/judge0.service.js"
import jest from "jest"

describe("Judge0 Service", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("evaluateCode", () => {
    it("should evaluate code against test cases", async () => {
      const testCases = [
        { input: "5", expectedOutput: "120" },
        { input: "3", expectedOutput: "6" },
      ]

      const result = await judge0Service.evaluateCode(
        71, // Python
        "def factorial(n):\n  if n <= 1:\n    return 1\n  return n * factorial(n-1)",
        testCases,
      )

      expect(result).toBeDefined()
      expect(result.score).toBeGreaterThanOrEqual(0)
      expect(result.score).toBeLessThanOrEqual(100)
      expect(result.totalTests).toBe(testCases.length)
    })

    it("should handle language IDs correctly", () => {
      expect(judge0Service.languageIds.Python).toBe(71)
      expect(judge0Service.languageIds["C++"]).toBe(54)
      expect(judge0Service.languageIds.JavaScript).toBe(63)
    })
  })
})
