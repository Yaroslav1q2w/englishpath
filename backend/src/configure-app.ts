import {
  type INestApplication,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api', { exclude: ['health'] })
  app.useGlobalPipes(new StandardSchemaValidationPipe())
  app.useGlobalInterceptors(
    new StandardSchemaSerializerInterceptor(app.get(Reflector)),
  )
}
