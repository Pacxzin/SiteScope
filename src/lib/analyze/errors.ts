/**
 * Erro de análise com mensagem amigável (em pt-BR) e status HTTP sugerido.
 * O Route Handler usa isso para responder de forma honesta ao usuário
 * em vez de mascarar a falha com dados mockados.
 */
export class AnalyzeError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "AnalyzeError";
    this.status = status;
  }
}
