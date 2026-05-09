/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    readonly NODE_ENV: 'development' | 'production' | 'test';
    readonly PORT?: string;
    readonly DATABASE_HOST?: string;
    readonly DATABASE_PORT?: string;
    readonly DATABASE_USERNAME?: string;
    readonly DATABASE_PASSWORD?: string;
    readonly DATABASE_NAME?: string;
    readonly MAX_FILE_SIZE?: string;
    readonly UPLOAD_DEST?: string;
    readonly WHISPER_MODEL?: string;
    readonly WHISPER_LANGUAGE?: string;
    readonly PYTHON_PATH?: string;
  }
}
