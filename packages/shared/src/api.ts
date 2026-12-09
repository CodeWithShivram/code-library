import * as z from 'zod';
import { API_ERROR_CODES, API_VERSION, PAGINATION } from './constants.ts';
import { requestIdSchema } from './primitives.ts';

export const apiErrorCodeSchema = z.enum(API_ERROR_CODES);
export const apiErrorDetailsSchema = z.strictObject({
  code: apiErrorCodeSchema,
  message: z.string().min(1).max(500),
});

export const apiErrorResponseSchema = z.strictObject({
  success: z.literal(false),
  error: apiErrorDetailsSchema,
  requestId: requestIdSchema,
});

export function apiSuccessSchema<T extends z.ZodType>(data: T) {
  return z.strictObject({ success: z.literal(true), data, requestId: requestIdSchema });
}

export function apiResponseSchema<T extends z.ZodType>(data: T) {
  return z.discriminatedUnion('success', [apiSuccessSchema(data), apiErrorResponseSchema]);
}

export const healthDataSchema = z.strictObject({ status: z.literal('ok') });
export const versionDataSchema = z.strictObject({
  name: z.string().min(1).max(64),
  version: z.string().min(1),
  apiVersion: z.literal(API_VERSION),
});
export const healthResponseSchema = apiResponseSchema(healthDataSchema);
export const versionResponseSchema = apiResponseSchema(versionDataSchema);

const positiveInteger = (value: unknown) =>
  typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : value;
const page = z.int().min(1);
const limit = z.int().min(1).max(PAGINATION.maxLimit);

export const paginationRequestSchema = z.strictObject({
  page: z.preprocess(positiveInteger, page.default(PAGINATION.defaultPage)),
  limit: z.preprocess(positiveInteger, limit.default(PAGINATION.defaultLimit)),
});

export const paginationMetadataSchema = z
  .strictObject({
    page,
    limit,
    total: z.int().nonnegative(),
    totalPages: z.int().nonnegative(),
  })
  .refine((value) => value.totalPages === Math.ceil(value.total / value.limit), {
    path: ['totalPages'],
    message: 'Must match total and limit',
  });

export function paginatedResponseSchema<T extends z.ZodType>(item: T) {
  const data = z
    .strictObject({ items: z.array(item), pagination: paginationMetadataSchema })
    .refine(({ items, pagination }) => items.length <= pagination.limit, {
      path: ['items'],
      message: 'Page has more items than its limit',
    });
  return apiResponseSchema(data);
}

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;
export type ApiErrorDetails = z.infer<typeof apiErrorDetailsSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
export type ApiSuccess<T> = z.infer<ReturnType<typeof apiSuccessSchema<z.ZodType<T>>>>;
export type HealthData = z.infer<typeof healthDataSchema>;
export type VersionData = z.infer<typeof versionDataSchema>;
export type RequestId = z.infer<typeof requestIdSchema>;
export type PaginationRequest = z.infer<typeof paginationRequestSchema>;
export type PaginationMetadata = z.infer<typeof paginationMetadataSchema>;
