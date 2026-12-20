export const steps = Object.freeze([
  { title: "Sensor de solo", text: "O sensor realiza uma leitura bruta." },
  {
    title: "Estação ESP32",
    text: "A estação organiza os dados e transmite por LoRa.",
  },
  {
    title: "Receptor ESP32",
    text: "O receptor avalia o sinal e encaminha JSON por Wi-Fi e HTTPS.",
  },
  {
    title: "API Node.js",
    text: "A API confere autorização e valida os dados antes de gravar.",
  },
  {
    title: "PostgreSQL no Supabase",
    text: "O identificador único vincula as tentativas à mesma coleta.",
  },
  {
    title: "Aplicativo",
    text: "A interface consulta as leituras autorizadas.",
  },
]);

export function passo(index, delta) {
  return Math.min(steps.length - 1, Math.max(0, index + delta));
}

export function initialReading() {
  return { attempts: 1, readings: [{ id: "Exemplo 01", raw: 1840 }] };
}

export function resend(reading) {
  if (reading.attempts >= 2) {
    return { reading, blocked: true };
  }
  return {
    reading: {
      attempts: reading.attempts + 1,
      readings: [...reading.readings],
    },
    blocked: false,
  };
}
