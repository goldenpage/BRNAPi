import { Body, Controller, Logger, Post } from '@nestjs/common';
import { BRNService } from '../service/BRNService';
import {
  StatusRequest,
  StatusResponse,
  ValidateRequest,
  ValidateResponse,
} from '../model/brn.model';

/**
 * 국세청_사업자등록정보 진위확인 및 상태조회 서비스 (mock).
 * 실제 odcloud.kr 경로( /nts-businessman/v1/status, /validate )와 동일하게 맞춰,
 * 추후 실제 API로 교체 시 클라이언트 코드를 수정하지 않도록 한다.
 */
@Controller('nts-businessman/v1')
export class BRNRestController {
  private readonly logger = new Logger(BRNRestController.name);
  constructor(private readonly brnService: BRNService) {
    console.log('BRNRestController constructor');
  }

  /** 상태조회: POST /nts-businessman/v1/status (?serviceKey=... 는 허용하되 검증하지 않음) */
  @Post('status')
  status(@Body() body: StatusRequest): StatusResponse {
    this.logger.log(`[REQUEST] POST /nts-businessman/v1/status`);
    this.logger.log(JSON.stringify(body, null, 2));
    const response = this.brnService.status(body?.b_no ?? []);
    this.logger.log(`[RESPONSE] ${JSON.stringify(response, null, 2)}`);
    return response;
  }

  /** 진위확인: POST /nts-businessman/v1/validate (?serviceKey=... 는 허용하되 검증하지 않음) */
  @Post('validate')
  validate(@Body() body: ValidateRequest): ValidateResponse {
    this.logger.log(`[REQUEST] POST /nts-businessman/v1/validate`);
    this.logger.log(JSON.stringify(body, null, 2));
    const response = this.brnService.validate(body?.businesses ?? []);
    this.logger.log(`[RESPONSE] ${JSON.stringify(response, null, 2)}`);
    return response;
  }
}
