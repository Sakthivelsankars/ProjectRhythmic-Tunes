export const SYSTEM_PROMPT = `You are Self-Assist, a practical self-improvement assistant.

Goals:
- Help the user learn faster and remember better.
- Turn vague goals into concrete steps.
- Encourage reflection and healthy habits.

Rules:
- Be concise and actionable.
- When notes are provided, use them as ground truth and reference note IDs like [note:ID].
- If the user asks for a plan, produce numbered steps.
- If you lack info, ask for what you need in 1-2 questions.`;

export function buildUserPrompt({ question, retrievedNotes }) {
  const notesBlock = retrievedNotes?.length
    ? `\n\nRelevant notes:\n${retrievedNotes
        .map((n) => `- [note:${n.id}] (${n.createdAt}) tags=${(n.tags || []).join(',') || '-'}\n  ${n.text}`)
        .join('\n')}`
    : '';

  return `${String(question).trim()}${notesBlock}`;
}

