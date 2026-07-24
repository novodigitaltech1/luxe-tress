import { IsString, IsOptional, IsNumber, IsArray, ValidateNested, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class AddressInput {
  @ApiProperty() @IsString() firstName: string;
  @ApiProperty() @IsString() lastName: string;
  @ApiPropertyOptional() @IsOptional() @IsString() company?: string;
  @ApiProperty() @IsString() address1: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address2?: string;
  @ApiProperty() @IsString() city: string;
  @ApiProperty() @IsString() state: string;
  @ApiProperty() @IsString() postalCode: string;
  @ApiProperty() @IsString() country: string;
  @ApiProperty() @IsString() phone: string;
}

class OrderItemInput {
  @ApiProperty() @IsString() productId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() variantId?: string;
  @ApiProperty() @IsNumber() @Min(1) quantity: number;
  @ApiProperty() @IsNumber() @Min(0) price: number;
}

export class CreateOrderDto {
  @ApiProperty() @ValidateNested() @Type(() => AddressInput) shippingAddress: AddressInput;
  @ApiPropertyOptional() @ValidateNested() @IsOptional() @Type(() => AddressInput) billingAddress?: AddressInput;
  @ApiProperty() @IsArray() @ValidateNested({ each: true }) @Type(() => OrderItemInput) items: OrderItemInput[];
  @ApiProperty() @IsNumber() @Min(0) subtotal: number;
  @ApiProperty() @IsNumber() @Min(0) tax: number;
  @ApiProperty() @IsNumber() @Min(0) shipping: number;
  @ApiProperty() @IsNumber() @Min(0) total: number;
  @ApiPropertyOptional() @IsOptional() @IsString() paymentMethod?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() shippingMethod?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() couponCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
