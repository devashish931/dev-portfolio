export const sendContactForm = async (data: any) => {
  const response = await fetch("/api/contact", {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
  return response;
};

export const sendAIQuery = async (data: any, signal: AbortSignal) => {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: data,
    signal,
  });
  return response;
};
