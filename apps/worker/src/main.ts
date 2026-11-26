import { Queue, Worker } from "bullmq";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  console.info("[worker] REDIS_URL ausente; worker não iniciado. Configure o ambiente para processar filas.");
} else {
  const connection = { url: redisUrl };
  const queue = new Queue("sqv-events", { connection });
  new Worker("sqv-events", async (job) => {
    console.info(`[worker] job=${job.name} id=${job.id} aguardando handler de domínio.`);
    return { status: "accepted", job: job.name };
  }, { connection });
  console.info("[worker] fila sqv-events iniciada.");
  void queue;
}

