import { Injectable, Logger } from '@nestjs/common';
import businesses from '../data/businesses.json';
import {
  BusinessRecord,
  StatusData,
  StatusResponse,
  ValidateBusiness,
  ValidateData,
  ValidateResponse,
} from '../model/brn.model';

/**
 * 국세청 사업자등록정보 진위확인/상태조회 (mock).
 * 데이터 소스는 businesses.json 한 곳뿐이라, 추후 실제 API로 교체 시
 * 이 서비스의 lookup 로직만 바꾸면 컨트롤러/응답 스펙은 그대로 유지된다.
 */
@Injectable()
export class BRNService {
  private readonly logger = new Logger(BRNService.name);
  private readonly db = businesses as BusinessRecord[];

  /** '-', 공백 제거 후 숫자만 남긴 사업자번호 */
  private normalize(bNo: string): string {
    return (bNo ?? '').replace(/[^0-9]/g, '');
  }

  private find(bNo: string): BusinessRecord | undefined {
    const key = this.normalize(bNo);
    return this.db.find((r) => r.b_no === key);
  }

  /** 미등록 사업자번호에 대한 응답(실제 API와 동일한 형태) */
  private notRegistered(bNo: string): StatusData {
    return {
      b_no: this.normalize(bNo),
      b_stt: '',
      b_stt_cd: '',
      tax_type: '국세청에 등록되지 않은 사업자등록번호입니다.',
      tax_type_cd: '',
      end_dt: '',
      utcc_yn: '',
      tax_type_change_dt: '',
      invoice_apply_dt: '',
      rbf_tax_type: '',
      rbf_tax_type_cd: '',
    };
  }

  private toStatusData(r: BusinessRecord): StatusData {
    return {
      b_no: r.b_no,
      b_stt: r.b_stt,
      b_stt_cd: r.b_stt_cd,
      tax_type: r.tax_type,
      tax_type_cd: r.tax_type_cd,
      end_dt: r.end_dt,
      utcc_yn: r.utcc_yn,
      tax_type_change_dt: r.tax_type_change_dt,
      invoice_apply_dt: r.invoice_apply_dt,
      rbf_tax_type: r.rbf_tax_type,
      rbf_tax_type_cd: r.rbf_tax_type_cd,
    };
  }

  /** 상태조회: POST /status */
  status(bNoList: string[]): StatusResponse {
    const list = Array.isArray(bNoList) ? bNoList : [];
    this.logger.log(`[STATUS] Processing ${list.length} items`);

    const data = list.map((bNo, idx) => {
      this.logger.log(`[STATUS-${idx}] Input: b_no=${bNo}`);
      const found = this.find(bNo);

      if (!found) {
        this.logger.warn(`[STATUS-${idx}] NOT FOUND in database`);
        return this.notRegistered(bNo);
      }

      this.logger.log(
        `[STATUS-${idx}] FOUND: b_stt=${found.b_stt}, tax_type=${found.tax_type}`,
      );
      return this.toStatusData(found);
    });

    const response: StatusResponse = {
      status_code: 'OK',
      request_cnt: list.length,
      valid_cnt: data.filter((d) => d.b_stt_cd !== '').length,
      data,
    };

    this.logger.log(
      `[STATUS] Complete - valid: ${response.valid_cnt}/${response.request_cnt}`,
    );
    return response;
  }

  /** 진위확인: POST /validate */
  validate(items: ValidateBusiness[]): ValidateResponse {
    const list = Array.isArray(items) ? items : [];
    this.logger.log(`[VALIDATE] Processing ${list.length} items`);

    const data: ValidateData[] = list.map((req, idx) => {
      this.logger.log(
        `[VALIDATE-${idx}] Input: b_no=${req.b_no}, p_nm=${req.p_nm}, b_nm=${req.b_nm}`,
      );
      const foundId = this.find(req.b_no);

      if (!foundId) {
        this.logger.warn(`[VALIDATE-${idx}] NOT FOUND in database`);
        return {
          b_no: this.normalize(req.b_no),
          valid: '02',
          valid_msg: '국세청에 등록되지 않은 사업자등록번호입니다.',
          request_param: req,
          status: this.notRegistered(req.b_no),
        };
      }

      // 필수 대조 항목: 개업일자 + 대표자성명 + 기업명
      const startMatch =
        this.normalize(foundId.start_dt) === this.normalize(req.start_dt);
      const nameMatch = (req.p_nm ?? '').trim() === foundId.p_nm.trim();
      const companyMatch = !req.b_nm || req.b_nm.trim() === foundId.b_nm.trim();

      this.logger.log(
        `[VALIDATE-${idx}] Match - start: ${startMatch}, name: ${nameMatch}, company: ${companyMatch}`,
      );

      const isValid = startMatch && nameMatch && companyMatch;

      this.logger.log(
        `[VALIDATE-${idx}] Result: valid=${isValid ? '01' : '02'}`,
      );

      return {
        b_no: foundId.b_no,
        valid: isValid ? '01' : '02',
        valid_msg: isValid ? '' : '입력하신 정보가 일치하지 않습니다.',
        request_param: req,
        status: this.toStatusData(foundId),
      };
    });

    const response = {
      status_code: 'OK',
      request_cnt: list.length,
      valid_cnt: data.filter((d) => d.valid === '01').length,
      data,
    };

    this.logger.log(
      `[VALIDATE] Complete - valid: ${response.valid_cnt}/${response.request_cnt}`,
    );
    return response;
  }
}
