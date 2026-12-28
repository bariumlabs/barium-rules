# NestJS examples

## guarded-routes

Catch:

```ts
@Get(':id')
@UseGuards(JwtAuthGuard)
find(@Param('id') id: string) { return this.users.find(id); }

@Delete(':id') // new
remove(@Param('id') id: string) { return this.users.remove(id); }
```

Leave alone:

```ts
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  @Delete(':id') // new
  remove(@Param('id') id: string) { return this.users.remove(id); }
}
```

## validated-input

Catch:

```ts
interface CreateUser { email: string }

@Post()
create(@Body() body: CreateUser) { return this.users.create(body); }
```

Leave alone:

```ts
class CreateUserDto {
  @IsEmail()
  email: string;
}

// main.ts calls app.useGlobalPipes(new ValidationPipe()).
@Post()
create(@Body() body: CreateUserDto) { return this.users.create(body); }
```

## nested-validation

Catch:

```ts
class CreateOrderDto {
  @IsArray()
  items: OrderItemDto[];
}
```

Leave alone:

```ts
class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
```

## extra-fields

Catch:

```ts
// A caller can send { "name": "Ada", "role": "admin" }.
app.useGlobalPipes(new ValidationPipe());

@Patch('me')
update(@Body() body: UpdateProfileDto, @User() user: CurrentUser) {
  return this.users.update(user.id, body);
}
```

Leave alone:

```ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

@Patch('me')
update(@Body() body: UpdateProfileDto, @User() user: CurrentUser) {
  return this.users.update(user.id, body);
}
```

## leaked-fields

Catch:

```ts
// Spreading makes a plain object, so @Exclude() on passwordHash is ignored.
@Get('me')
@UseInterceptors(ClassSerializerInterceptor)
async me(@User() user: CurrentUser) {
  return { ...(await this.users.find(user.id)) };
}
```

Leave alone:

```ts
@Get('me')
async me(@User() user: CurrentUser) {
  const { id, name } = await this.users.find(user.id);
  return { id, name };
}
```

## shared-state

Catch:

```ts
@Injectable()
export class ReportService {
  private accountId: string;

  async build(accountId: string) {
    this.accountId = accountId;
    await this.loadTotals();
    return this.render(this.accountId);
  }
}
```

Leave alone:

```ts
@Injectable()
export class ReportService {
  async build(accountId: string) {
    const totals = await this.loadTotals(accountId);
    return this.render(accountId, totals);
  }
}
```

## outside-transaction

Catch:

```ts
await this.dataSource.transaction(async (manager) => {
  await manager.save(order);
  await this.stockRepository.decrement({ id: order.itemId }, 'count', 1);
});
```

Leave alone:

```ts
await this.dataSource.transaction(async (manager) => {
  await manager.save(order);
  await manager.decrement(Stock, { id: order.itemId }, 'count', 1);
});
```

## background-errors

Catch:

```ts
@OnEvent('order.placed')
async sendReceipt(order: Order) {
  await this.mail.send(order.email);
}
```

Leave alone:

```ts
@OnEvent('order.placed')
async sendReceipt(order: Order) {
  await this.receiptQueue.add('send', { orderId: order.id }, { attempts: 5 });
}
```

## repeated-cron

Catch:

```ts
// Three copies of the app run, so customers are charged three times.
@Cron('0 0 1 * *')
async chargeSubscriptions() {
  await this.billing.chargeAll();
}
```

Leave alone:

```ts
@Cron('0 0 1 * *')
async chargeSubscriptions() {
  await this.locks.runOnce('charge-subscriptions', () => this.billing.chargeAll());
}
```

## request-scope

Catch:

```ts
// Injected by almost every service in the app.
@Injectable({ scope: Scope.REQUEST })
export class LoggerService {
  constructor(@Inject(REQUEST) private readonly request: Request) {}
}
```

Leave alone:

```ts
// Reads the request id from AsyncLocalStorage, so one instance is enough.
@Injectable()
export class LoggerService {
  constructor(private readonly context: RequestContext) {}
}
```

## clean-shutdown

Catch:

```ts
// ConsumerService closes its connection in onModuleDestroy, which is never called.
const app = await NestFactory.create(AppModule);
await app.listen(3000);
```

Leave alone:

```ts
const app = await NestFactory.create(AppModule);
app.enableShutdownHooks();
await app.listen(3000);
```

## hybrid-app

Catch:

```ts
app.useGlobalPipes(new ValidationPipe());
app.connectMicroservice(options);
```

Leave alone:

```ts
app.useGlobalPipes(new ValidationPipe());
app.connectMicroservice(options, { inheritAppConfig: true });
```

## circular-modules

Catch:

```ts
@Module({ imports: [forwardRef(() => OrdersModule)] })
export class PaymentsModule {}
```

Leave alone:

```ts
// PricingModule holds what orders and payments both need.
@Module({ imports: [PricingModule] })
export class PaymentsModule {}
```
