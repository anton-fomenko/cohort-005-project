// The mechanical half of CODING_STANDARDS.md: rules a linter can hold, so the
// reviewer does not have to.

const NUMBER_PARSERS = new Set(["Number", "parseInt", "parseFloat"]);

const isIdentifier = (node, name) =>
  node?.type === "Identifier" && node.name === name;

// `params.lessonId`, `params["lessonId"]`, or `formData.get("quizId")`.
const isUntrustedInput = (node) =>
  (node?.type === "MemberExpression" && isIdentifier(node.object, "params")) ||
  (node?.type === "CallExpression" &&
    node.callee.type === "MemberExpression" &&
    isIdentifier(node.callee.object, "formData") &&
    isIdentifier(node.callee.property, "get"));

// CODING_STANDARDS.md "Parse untrusted input with a schema, at the edge".
const parseAtTheEdge = {
  meta: {
    type: "problem",
    messages: {
      coerced:
        "Parse route params and form fields with a zod schema through parseParams or parseFormData (~/lib/validation), not Number(). CODING_STANDARDS.md: Parse untrusted input with a schema, at the edge.",
    },
  },
  create(context) {
    const check = (node, input) => {
      if (isUntrustedInput(input))
        context.report({ node, messageId: "coerced" });
    };
    return {
      CallExpression(node) {
        if (node.callee.type !== "Identifier") return;
        if (!NUMBER_PARSERS.has(node.callee.name)) return;
        check(node, node.arguments[0]);
      },
      UnaryExpression(node) {
        if (node.operator === "+") check(node, node.argument);
      },
    };
  },
};

const isDate = (node) => isIdentifier(node, "Date");

// CODING_STANDARDS.md "Inject the clock".
const injectTheClock = {
  meta: {
    type: "problem",
    messages: {
      clock:
        "Take the time as an argument (`now: Date`) instead of reading the clock here. CODING_STANDARDS.md: Inject the clock.",
    },
  },
  create(context) {
    return {
      NewExpression(node) {
        if (isDate(node.callee) && node.arguments.length === 0) {
          context.report({ node, messageId: "clock" });
        }
      },
      CallExpression(node) {
        const { callee } = node;
        if (
          callee.type === "MemberExpression" &&
          isDate(callee.object) &&
          isIdentifier(callee.property, "now")
        ) {
          context.report({ node, messageId: "clock" });
        }
      },
    };
  },
};

export default {
  meta: { name: "standards" },
  rules: {
    "parse-at-the-edge": parseAtTheEdge,
    "inject-the-clock": injectTheClock,
  },
};
