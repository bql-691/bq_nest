export class RegisterUserCommand {
  constructor(
    readonly username: string,
    readonly password: string,
    readonly confirmPassword: string,
  ) {}
}
