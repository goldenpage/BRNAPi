// 국세청_사업자등록정보 진위확인 및 상태조회 서비스 (mock) 타입 정의
// 실제 odcloud.kr / 국세청 API 응답 스펙을 그대로 따른다.

/** businesses.json 한 건(=DB 레코드). 상태조회 + 진위확인에 필요한 정보를 모두 가진다. */
export interface BusinessRecord {
  b_no: string; // 사업자등록번호 (10자리, '-' 없음)
  b_stt: string; // 납세자상태: 계속사업자 / 휴업자 / 폐업자
  b_stt_cd: string; // 01 계속 / 02 휴업 / 03 폐업
  tax_type: string; // 과세유형 메시지
  tax_type_cd: string; // 01 일반 / 02 간이 ...
  end_dt: string; // 폐업일 (YYYYMMDD), 없으면 ''
  utcc_yn: string; // 단위과세전환폐업여부 Y/N
  tax_type_change_dt: string; // 최근 과세유형 전환일자
  invoice_apply_dt: string; // 세금계산서적용일자
  rbf_tax_type: string; // 직전 과세유형 메시지
  rbf_tax_type_cd: string;

  // 진위확인(/validate) 대조용 추가 정보
  start_dt: string; // 개업일자 (YYYYMMDD)
  p_nm: string; // 대표자성명
  b_nm: string; // 상호
}

/** /status 응답의 data 항목 (상태 필드만 노출) */
export type StatusData = Pick<
  BusinessRecord,
  | 'b_no'
  | 'b_stt'
  | 'b_stt_cd'
  | 'tax_type'
  | 'tax_type_cd'
  | 'end_dt'
  | 'utcc_yn'
  | 'tax_type_change_dt'
  | 'invoice_apply_dt'
  | 'rbf_tax_type'
  | 'rbf_tax_type_cd'
> & { tax_type?: string };

/** POST /status 요청 본문 */
export interface StatusRequest {
  b_no: string[];
}

/** POST /status 응답 */
export interface StatusResponse {
  status_code: string; // 예: 'OK', 'BAD_JSON_REQUEST'
  request_cnt: number;
  valid_cnt: number;
  data: StatusData[];
}

/** /validate 요청의 businesses 항목 */
export interface ValidateBusiness {
  b_no: string; // 필수
  start_dt: string; // 필수: 개업일자
  p_nm: string; // 필수: 대표자성명
  p_nm2?: string; // 대표자성명2
  b_nm?: string; // 상호
  corp_no?: string; // 법인등록번호
  b_sector?: string; // 주업태명
  b_type?: string; // 주종목명
  b_adr?: string; // 사업장주소
}

/** POST /validate 요청 본문 */
export interface ValidateRequest {
  businesses: ValidateBusiness[];
}

/** /validate 응답의 data 항목 */
export interface ValidateData {
  b_no: string;
  valid: '01' | '02'; // 01 일치 / 02 불일치
  valid_msg?: string;
  request_param: ValidateBusiness;
  status?: StatusData;
}

/** POST /validate 응답 */
export interface ValidateResponse {
  status_code: string; // 예: 'OK'
  request_cnt: number;
  valid_cnt: number;
  data: ValidateData[];
}
