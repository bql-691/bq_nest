export class Actor {
  constructor(
    readonly id: string,
    readonly username: string,
    readonly roles: readonly string[],
    readonly permissions: ReadonlySet<string>,
  ) {}

  hasPermission(permission: string): boolean {
    return this.permissions.has('*') || this.permissions.has(permission);
  }
}
