export type Opaque<Type, Token extends string> = Type & {
  readonly __opaque__: Token
}
