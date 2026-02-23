import type { InjectionKey } from 'vue'
import type { EnterpriseApi } from '@/shared/net/api/enterprise-api'
import type { RequestManager } from '@/shared/net/request-manager'

export const EnterpriseApiKey: InjectionKey<EnterpriseApi> = Symbol('EnterpriseApi')

export const RequestManagerKey: InjectionKey<RequestManager> = Symbol('RequestManager')
