import { IsOptional, IsString } from 'class-validator';

// Reserved for future filtering (e.g. by date range). Currently dashboard
// summary is computed for "today" relative to the authenticated user.
export class DashboardQueryDto {
  @IsOptional()
  @IsString()
  timezone?: string;
}
