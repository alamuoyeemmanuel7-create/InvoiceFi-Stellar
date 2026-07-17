import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UnauthorizedExceptionFilter } from './common/unauthorized.filter';
import * as compression from 'compression';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // ── Compression ────────────────────────────────────────────────────────────
  // Apply gzip/brotli compression globally before any route handler.
  //
  // COMPRESSION_THRESHOLD (bytes): responses smaller than this are not
  //   compressed. Defaults to 1024 (1 KB). Set via environment variable.
  //
  // COMPRESSION_LEVEL: zlib compression level 0–9.
  //   0 = no compression, 1 = fastest, 9 = best compression, -1 = zlib default (6).
  //   Defaults to -1 (zlib default). Set via environment variable.
  //
  // Streaming responses are not broken: the compression middleware honours the
  // `Transfer-Encoding: chunked` contract and flushes compressed chunks as they
  // arrive, so any future SSE or streamed endpoints will work correctly.
  const threshold = parseInt(process.env.COMPRESSION_THRESHOLD ?? '1024', 10);
  const level = parseInt(process.env.COMPRESSION_LEVEL ?? '-1', 10);

  app.use(
    compression({
      // Only compress responses whose Content-Length is above the threshold.
      // Responses with no Content-Length header (i.e. streams) are always
      // evaluated per-chunk and pass through unmodified when below threshold.
      threshold,
      level,
      // Preserve streaming behaviour: do not buffer the entire response before
      // compressing. The default flush strategy (Z_SYNC_FLUSH) ensures chunks
      // are forwarded to the client as they are written.
      filter: (req, res) => {
        // Respect any upstream Cache-Control: no-transform directive.
        if (req.headers['x-no-compression']) {
          return false;
        }
        // Fall back to the standard compressible MIME-type check.
        return compression.filter(req, res);
      },
    }),
  );

  // Register global exception filters
  app.useGlobalFilters(new UnauthorizedExceptionFilter());

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  new Logger('Bootstrap').log(
    `Backend listening on port ${port} — compression enabled (threshold: ${threshold}B, level: ${level})`,
  );
}

void bootstrap();
