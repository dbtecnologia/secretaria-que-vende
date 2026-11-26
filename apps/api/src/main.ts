import { ValidationPipe } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { json, urlencoded } from "express";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/api-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const http = app.getHttpAdapter().getInstance();
  http.set("trust proxy", 1);
  http.use(helmet());
  http.use(json({ limit: "100kb" }));
  http.use(urlencoded({ extended: false, limit: "50kb" }));
  http.use((request: { header: (name: string) => string | undefined; requestId?: string }, response: { setHeader: (name: string, value: string) => void }, next: () => void) => {
    const requestId = request.header("x-request-id")?.slice(0, 80) || randomUUID();
    request.requestId = requestId;
    response.setHeader("x-request-id", requestId);
    next();
  });
  app.setGlobalPrefix("api/v1");
  const origins = new Set(
    (process.env.CORS_ORIGINS ?? process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
  app.enableCors({
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => callback(null, !origin || origins.has(origin)),
    credentials: false,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "x-tenant-id", "x-request-id"],
    maxAge: 600,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  app.useGlobalFilters(new ApiExceptionFilter());

  if (process.env.NODE_ENV !== "production" && process.env.ENABLE_API_DOCS === "true") {
    const config = new DocumentBuilder()
      .setTitle("Secretária que Vende API")
      .setDescription("API REST versionada da plataforma Secretária que Vende.")
      .setVersion("1.0")
      .addBearerAuth()
      .build();
    SwaggerModule.setup("docs", app, SwaggerModule.createDocument(app, config));
  }

  await app.listen(Number(process.env.PORT ?? 3001));
}

void bootstrap();

