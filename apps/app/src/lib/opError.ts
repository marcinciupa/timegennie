// A refusal: the panel shows the message, the API returns it with the status.
export class OpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
