// // services/classificationService.js

// custom

// async function classifyText(text) {
//   const lower = text.toLowerCase();

//   if (lower.includes("invoice") || lower.includes("amount due") || lower.includes("gst")) {
//     return { label: "invoice", confidence: 0.95 };
//   }
//   if (lower.includes("agreement") || lower.includes("party") || lower.includes("clause")) {
//     return { label: "legal_contract", confidence: 0.9 };
//   }
//   if (lower.includes("tax") || lower.includes("pan") || lower.includes("tds")) {
//     return { label: "tax_document", confidence: 0.9 };
//   }
//   if (lower.includes("dear") || lower.includes("regards") || lower.includes("sincerely")) {
//     return { label: "correspondence", confidence: 0.85 };
//   }

//   return { label: "unknown", confidence: 0.5 };
// }

// module.exports = { classifyText };


// huggingface


// const axios = require("axios");

// async function classifyText(text) {
//   try {
//     const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
//     if (!HF_API_KEY) throw new Error("Missing HuggingFace API key");

//     const labels = [
//       "invoice",
//       "legal contract",
//       "tax document",
//       "correspondence",
//       "general document"
//     ];

//     const response = await axios.post(
//       "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli",
//       {
//         inputs: text,
//         parameters: { candidate_labels: labels }
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${HF_API_KEY}`,
//           "Content-Type": "application/json"
//         }
//       }
//     );

//     const data = response.data;

//     // response MUST be an array of { label, score }
//     if (!Array.isArray(data) || data.length === 0) {
//       console.error("HuggingFace unexpected response:", data);
//       throw new Error("Invalid HuggingFace response format");
//     }

//     // Highest scoring classification
//     const best = data[0];

//     return {
//       label: best.label,
//       confidence: best.score,
//       candidates: data
//     };

//   } catch (err) {
//     console.error("HuggingFace classification error:", err.response?.data || err.message);

//     return {
//       label: "unknown",
//       confidence: 0,
//       candidates: []
//     };
//   }
// }

// module.exports = { classifyText };

// services/classificationService.js
const axios = require("axios");

/* -------------------------------------------------------
   HUGGING FACE CLASSIFIER
------------------------------------------------------- */
async function classifyWithHuggingFace(text) {
  const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
  if (!HF_API_KEY) throw new Error("Missing HuggingFace API key");

  const labels = [
    "invoice",
    "legal contract",
    "tax document",
    "correspondence",
    "general document"
  ];

  const response = await axios.post(
    "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli",
    {
      inputs: text,
      parameters: { candidate_labels: labels }
    },
    {
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  const data = response.data;

  if (!Array.isArray(data) || data.length === 0) {
    console.error("HF unexpected response:", data);
    throw new Error("Invalid HuggingFace response format");
  }

  return {
    label: data[0].label,
    confidence: data[0].score,
    candidates: data
  };
}

/* -------------------------------------------------------
   OPENAI CLASSIFIER (gpt-4o-mini)
------------------------------------------------------- */
async function classifyWithOpenAI(text) {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) throw new Error("Missing OpenAI API key");

  const labels = [
    "invoice",
    "legal contract",
    "tax document",
    "correspondence",
    "general document"
  ];

  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a document classifier. Return JSON only." },
        { role: "user", content: `Classify this into one of ${labels.join(", ")}.  
Return JSON: { "label": "", "confidence": number }.  
TEXT:\n${text}` }
      ]
    },
    {
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  let raw = response.data.choices[0].message.content.trim();
  let parsed;

  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error("OpenAI returned non-JSON:", raw);
    throw new Error("Invalid OpenAI response");
  }

  return {
    label: parsed.label || "unknown",
    confidence: parsed.confidence || 0.5,
    candidates: []
  };
}


async function classifyText(text, model = "huggingface") {
  try {
    if (model === "openai") {
      return await classifyWithOpenAI(text);
    }

    // default = huggingface
    return await classifyWithHuggingFace(text);

  } catch (err) {
    console.error(`${model} classification error:`, err.message);

    return {
      label: "unknown",
      confidence: 0,
      candidates: []
    };
  }
}

module.exports = { classifyText };