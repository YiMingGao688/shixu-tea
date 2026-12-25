/** 创作类型和祝福对象与服务端枚举对应。 */
export type CreativeKind = 'TEA_COPY' | 'GREETING'
export type Audience = 'GENERAL' | 'FRIEND' | 'FAMILY'

export interface CreativeDraft {
  /** 文案或贺卡标题。 */
  title: string
  /** 文案或贺卡正文。 */
  body: string
}
