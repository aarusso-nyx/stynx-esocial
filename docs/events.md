# Lifted eSocial Events

Active implementations live under `packages/domain/src/builders/`,
`packages/domain/src/xml/`, and `packages/domain/src/returns/`. Golden XML
examples live under `docs/templates/golden/` so operators and reviewers can
inspect concrete payload shape without walking source fixtures.

## Table Events

Active builders live in `packages/domain/src/builders/<event>/`. They consume
DTOs from `@esocial/contracts`, produce unsigned XML for the signing/XSD/SOAP
workers, and do not import or query SGP code. Shared table XML helpers live in
`packages/domain/src/xml/builders/tables/index.ts`.

| Event | Purpose | Production implementation | Status | XML example |
| --- | --- | --- | --- | --- |
| S-1000 | Employer/contributor information | `builders/s1000/builder.ts` | Active | `templates/golden/builders/s1000.golden.xml` |
| S-1005 | Establishment/workplace table | `builders/s1005/builder.ts` | Active | `templates/golden/builders/s1005.golden.xml` |
| S-1010 | Rubric table | `builders/s1010/builder.ts` | Active | `templates/golden/builders/s1010.golden.xml` |
| S-1020 | Tax lotation table | `builders/s1020/builder.ts` | Active | `templates/golden/builders/s1020.golden.xml` |
| S-1030 | Job/cargo table | Not promoted | Deferred: no active S-1.3 `evtTabCargo.xsd` binding is present in the retained XSD bundle | `templates/golden/builders/s1030.golden.xml` |
| S-1040 | Function table | Not promoted | Deferred: no active S-1.3 `evtTabFuncao.xsd` binding is present in the retained XSD bundle | `templates/golden/builders/s1040.golden.xml` |
| S-1050 | Work schedule table | `builders/s1050/builder.ts` | Active | `templates/golden/builders/s1050.golden.xml` |
| S-1060 | Work environment table | Not promoted | Deferred: available golden uses legacy `evtTabAmbiente/v02_05_00`, and no active current-layout XSD binding is present | `templates/golden/builders/s1060.golden.xml` |
| S-1070 | Administrative/judicial process table | `builders/s1070/builder.ts` | Active | `templates/golden/builders/s1070.golden.xml` |

### Promoted Table DTOs

Common DTO fields for every promoted table event:

| Field | Required | Meaning |
| --- | --- | --- |
| `eventClass` | Yes | One of `S-1000`, `S-1005`, `S-1010`, `S-1020`, `S-1050`, or `S-1070`. |
| `tenantId` | Yes | Opaque eSocial tenant identifier from the ingress contract. |
| `sourceEntityId` | Yes | Opaque SGP source entity id. The eSocial service does not dereference it. |
| `sourceEventId` | No | Opaque producer event id used for traceability when present. |
| `sourceEventId` | Yes | Opaque producer event id used for traceability and idempotency. |
| `validityStart` | Yes | Table validity start in `YYYY-MM` format. |
| `employerCnpj` | Yes | Employer registration used to fill `ideEmpregador`; eSocial stores it as DTO data, not as an SGP relation. |
| `environment` | No | DTO environment: `qualification`, `restricted_production`, or `production`. |

Event-specific DTO fields:

| Event | DTO branch | Required event-specific fields |
| --- | --- | --- |
| S-1000 | `S1000EmployerInfoDto` | `legalName`, `taxClassification`; optional cooperation/construction/payroll-exemption indicators. |
| S-1005 | `S1005EstablishmentDto` | `establishmentRegistrationNumber`; optional `cnaePreponderante`. |
| S-1010 | `S1010RubricDto` | `rubricCode`, `rubricTableId`, `description`, `rubricType`, `natureCode`, and incidence codes. |
| S-1020 | `S1020TaxLotationDto` | `lotationCode`; optional `lotationTypeCode`, `fpasCode`, `thirdPartyCode`. |
| S-1050 | `S1050WorkScheduleDto` | `workScheduleCode`, `description`, `dailyHours`. |
| S-1070 | `S1070ProcessDto` | `processNumber`, `subject`; optional `processType`, `matterIndicator`. |

### Promoted Table Metadata

| Event | Root | Event element | Namespace | XSD binding | Table dependencies |
| --- | --- | --- | --- | --- | --- |
| S-1000 | `eSocial` | `evtInfoEmpregador` | `http://www.esocial.gov.br/schema/evt/evtInfoEmpregador/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtInfoEmpregador.xsd` | None |
| S-1005 | `eSocial` | `evtTabEstab` | `http://www.esocial.gov.br/schema/evt/evtTabEstab/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtTabEstab.xsd` | S-1000 |
| S-1010 | `eSocial` | `evtTabRubrica` | `http://www.esocial.gov.br/schema/evt/evtTabRubrica/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtTabRubrica.xsd` | S-1000 |
| S-1020 | `eSocial` | `evtTabLotacao` | `http://www.esocial.gov.br/schema/evt/evtTabLotacao/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtTabLotacao.xsd` | S-1000 |
| S-1050 | `eSocial` | `evtTabJornada` | `http://www.esocial.gov.br/schema/evt/evtTabJornada/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtTabJornada.xsd` | S-1000 |
| S-1070 | `eSocial` | `evtTabProcesso` | `http://www.esocial.gov.br/schema/evt/evtTabProcesso/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtTabProcesso.xsd` | S-1000 |

## Periodic Payroll Events

Promoted periodic builders live in
`packages/domain/src/xml/builders/periodic/index.ts`. They accept normalized
DTOs from the bus, use SGP ids only as opaque source identifiers, and do not
read payroll, HR, eSocial state, or SGP database tables.

| Event | Purpose | Production implementation | Status | XML example |
| --- | --- | --- | --- | --- |
| S-1200 | Worker remuneration | `builders/s1200/builder.ts` | Active | `templates/golden/builders/s1200-three-workers.golden.xml` |
| S-1202 | RPPS remuneration | `builders/s1202/builder.ts` | Active | `templates/golden/builders/s1202-rpps-workers.golden.xml` |
| S-1207 | RPPS benefit payment | `builders/s1207/builder.ts` | Active | `templates/golden/builders/s1207-rpps-benefit.golden.xml` |
| S-1210 | Labor income payment | `builders/s1210/builder.ts` | Active | `templates/golden/builders/s1210-confirmed-payments.golden.xml` |
| S-1280 | Complementary information for periodic events | `builders/s1280/builder.ts` | Active | `templates/golden/builders/s1280.golden.xml` |
| S-1298 | Reopening periodic events | `builders/s1298/builder.ts` | Active | `templates/golden/builders/s1298.golden.xml` |
| S-1299 | Periodic closure | `builders/s1299/builder.ts` | Active | `templates/golden/builders/s1299.golden.xml` |

No preferred periodic payroll event is deferred in this batch.

### Promoted Periodic DTOs

Common DTO fields for every promoted periodic event:

| Field | Required | Meaning |
| --- | --- | --- |
| `eventClass` | Yes | One of `S-1200`, `S-1202`, `S-1207`, `S-1210`, `S-1298`, or `S-1299`. |
| `tenantId` | Yes | Opaque eSocial tenant identifier from the ingress contract. |
| `sourceEventId` | Yes | Opaque producer event id used for traceability. |
| `competence` | Yes | Monthly apuracao period in `YYYY-MM` format. |
| `employerCnpj` | Yes | Employer registration number used to fill `ideEmpregador`; the builder does not resolve it. |
| `operation` | No | Currently `original`; rectification/exclusion DTOs remain separate contract work. |
| `environment` | No | eSocial environment code; defaults to `2` for qualification/sandbox. |
| `processEmitter` | No | eSocial `procEmi`; defaults to `1`. |
| `processVersion` | No | eSocial `verProc`; defaults to the lifted golden value `SGP-0.0.1` pending product-version finalization. |

Event-specific DTO fields:

| Event | DTO branch | Required event-specific fields |
| --- | --- | --- |
| S-1200 | `workers[]` | `payrollRunId`, `payrollRunStatus=GENERATED`; each worker carries `employeeId`, `registration`, `cpf`, `categoryCode`, and `rubrics[]` with `code`, `kind`, and `amount`; optional `tableCode`, `quantity`, `establishmentRegistrationNumber`, `lotationCode`, `ideDmDev`, `eventId`. |
| S-1202 | `workers[]` | `payrollRunId`, `payrollRunStatus=GENERATED`; each RPPS worker carries `employeeId`, `registration`, `cpf`, `categoryCode`, and `rubrics[]` with `rubricCode`, `kind`, and `amount`; optional `rubricTableId`, `quantity`, `establishmentRegistrationNumber`, `ideDmDev`, `eventId`. |
| S-1207 | `benefits[]` | `payrollRunId`, `payrollRunStatus=GENERATED`; each benefit carries `employeeId`, `beneficiaryCpf`, `benefitSourceKind`, opaque S-2410 `benefitSourceId`, `benefitNumber`, `activeBenefitCount=1`, and `rubrics[]`; optional `establishmentRegistrationNumber`, `ideDmDev`, `eventId`. |
| S-1210 | `payments[]` | `paymentBatchId`, `paymentBatchStatus=PAID`, `confirmedTotal`; each payment carries `employeeId`, `cpf`, `amount`, `paymentDate`, and accepted remuneration `receiptReference`; optional `payrollRunId`, `ideDmDev`, `eventId`. |
| S-1280 | Complementary info | `tenantId`, `sourceEventId`, `employerCnpj`, `competence`; optional `substPatr` (indSubstPatr + percRedContrib), `substPatrOpPort[]` (codLotacao), `ativConcom` (fatorMes + fator13), `percTransf11096`. |
| S-1298 | Reopening closure evidence | `acceptedClosureReceipt`, `acceptedClosureAt`; optional `sourceEntityId`, `eventId`. The builder fails before XML if the accepted S-1299 receipt is absent. |
| S-1299 | Closure acceptance summary | `pendingPeriodicEvents[]`, `acceptedEventCounts.remuneration`, `acceptedEventCounts.payments`; `pendingPeriodicEvents` must be empty before XML is built; optional `sourceEntityId`, `eventId`. |

### Promoted Periodic Metadata

| Event | Root | Event element | Namespace | XSD binding | Table dependencies | Receipt dependencies |
| --- | --- | --- | --- | --- | --- | --- |
| S-1200 | `eSocial` | `evtRemun` | `http://www.esocial.gov.br/schema/evt/evtRemun/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtRemun.xsd` | S-1000, S-1005, S-1010, S-1020 | None |
| S-1202 | `eSocial` | `evtRmnRPPS` | `http://www.esocial.gov.br/schema/evt/evtRmnRPPS/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtRmnRPPS.xsd` | S-1000, S-1005, S-1010 | None |
| S-1207 | `eSocial` | `evtBenPrRP` | `http://www.esocial.gov.br/schema/evt/evtBenPrRP/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtBenPrRP.xsd` | S-1000, S-1010 | S-2410 |
| S-1210 | `eSocial` | `evtPgtos` | `http://www.esocial.gov.br/schema/evt/evtPgtos/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtPgtos.xsd` | S-1000 | S-1200, S-1202, S-1207 |
| S-1280 | `eSocial` | `evtInfoComplPer` | `http://www.esocial.gov.br/schema/evt/evtInfoComplPer/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtInfoComplPer.xsd` | S-1000 | None |
| S-1298 | `eSocial` | `evtReabreEvPer` | `http://www.esocial.gov.br/schema/evt/evtReabreEvPer/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtReabreEvPer.xsd` | S-1000 | S-1299 |
| S-1299 | `eSocial` | `evtFechaEvPer` | `http://www.esocial.gov.br/schema/evt/evtFechaEvPer/v_S_01_03_00` | `packages/domain/src/xml/xsd/bundle/evtFechaEvPer.xsd` | S-1000 | S-1200, S-1202, S-1207, S-1210 |

## Non-Periodic Labor, SST, and TS-V Events

Promoted worker/SST/TSV builders live in
`packages/domain/src/builders/<event>/builder.ts` and share the active
DTO-to-XML adapter in `packages/domain/src/builders/worker-adapter.ts`. They do
not read SGP schemas; SGP context is carried as opaque DTO ids and accepted
receipt references.

| Event | Purpose | Production implementation | Status | XML example |
| --- | --- | --- | --- | --- |
| S-2190 | Preliminary worker registration (pre-admission) | `builders/s2190/builder.ts` | Active | `templates/golden/builders/s2190.golden.xml` |
| S-2200 | Worker admission/initial registration | `builders/s2200/builder.ts` | Active | `templates/golden/builders/s2200.golden.xml` |
| S-2205 | Worker cadastral change | `builders/s2205/builder.ts` | Active | `templates/golden/builders/s2205.golden.xml` |
| S-2206 | Worker contract change | `builders/s2206/builder.ts` | Active | `templates/golden/builders/s2206-promotion.golden.xml` |
| S-2210 | Work accident communication | `builders/s2210/builder.ts` | Active | `templates/golden/builders/s2210-inicial.golden.xml` |
| S-2220 | Occupational health monitoring | `builders/s2220/builder.ts` | Active | `templates/golden/builders/s2220-periodico.golden.xml` |
| S-2230 | Temporary leave/absence | `builders/s2230/builder.ts` | Active | `templates/golden/builders/s2230-medical-leave.golden.xml` |
| S-2240 | Workplace risk exposure | `builders/s2240/builder.ts` | Active | `templates/golden/builders/s2240-noise-start.golden.xml` |
| S-2298 | Reintegration | `builders/s2298/builder.ts` | Active | `templates/golden/builders/s2298.golden.xml` |
| S-2299 | Termination | `builders/s2299/builder.ts` | Active | `templates/golden/builders/s2299-with-notice.golden.xml` |
| S-2300 | TS-V start | `builders/s2300/builder.ts` | Active | `templates/golden/builders/s2300-estagiario.golden.xml` |
| S-2306 | TS-V contract change | `builders/s2306/builder.ts` | Active | `templates/golden/builders/s2306.golden.xml` |
| S-2399 | TS-V termination | `builders/s2399/builder.ts` | Active | `templates/golden/builders/s2399-estagiario.golden.xml` |

Additional golden variants are retained for S-2210 reopening/death, S-2220 exam
types, S-2230 vacation, S-2240 start/change/end, S-2298 reintegration variants,
S-2299 notice variants, S-2300 category variants, S-2306 alteration variants,
and S-2399 category variants.

### DTO and Metadata References

The active builders use the A3 DTO names below. They intentionally keep
SGP identifiers opaque and produce unsigned XML; XSD validation, signing, SOAP
submission, and status persistence are owned by the adjacent workers.

| Event | DTO type | Active builder | Event element | XSD binding | Dependencies |
| --- | --- | --- | --- | --- | --- |
| S-1000 | `S1000EmployerInfoDto` | `packages/domain/src/builders/s1000/builder.ts` | `evtInfoEmpregador` | `packages/domain/src/xml/xsd/bundle/evtInfoEmpregador.xsd` | None |
| S-1005 | `S1005EstablishmentDto` | `packages/domain/src/builders/s1005/builder.ts` | `evtTabEstab` | `packages/domain/src/xml/xsd/bundle/evtTabEstab.xsd` | S-1000 |
| S-1010 | `S1010RubricDto` | `packages/domain/src/builders/s1010/builder.ts` | `evtTabRubrica` | `packages/domain/src/xml/xsd/bundle/evtTabRubrica.xsd` | S-1000 |
| S-1020 | `S1020TaxLotationDto` | `packages/domain/src/builders/s1020/builder.ts` | `evtTabLotacao` | `packages/domain/src/xml/xsd/bundle/evtTabLotacao.xsd` | S-1000 |
| S-1050 | `S1050WorkScheduleDto` | `packages/domain/src/builders/s1050/builder.ts` | `evtTabJornada` | `packages/domain/src/xml/xsd/bundle/evtTabJornada.xsd` | S-1000 |
| S-1070 | `S1070ProcessDto` | `packages/domain/src/builders/s1070/builder.ts` | `evtTabProcesso` | `packages/domain/src/xml/xsd/bundle/evtTabProcesso.xsd` | S-1000 |
| S-1200 | `S1200RemunerationDto` | `packages/domain/src/builders/s1200/builder.ts` | `evtRemun` | `packages/domain/src/xml/xsd/bundle/evtRemun.xsd` | S-1000, S-1005, S-1010, S-1020 |
| S-1202 | `S1202RppsRemunerationDto` | `packages/domain/src/builders/s1202/builder.ts` | `evtRmnRPPS` | `packages/domain/src/xml/xsd/bundle/evtRmnRPPS.xsd` | S-1000, S-1005, S-1010 |
| S-1207 | `S1207RppsBenefitPaymentDto` | `packages/domain/src/builders/s1207/builder.ts` | `evtBenPrRP` | `packages/domain/src/xml/xsd/bundle/evtBenPrRP.xsd` | S-1000, S-1010; opaque S-2410 `benefitIdentifier` via `benefitSourceId` |
| S-1210 | `S1210PaymentDto` | `packages/domain/src/builders/s1210/builder.ts` | `evtPgtos` | `packages/domain/src/xml/xsd/bundle/evtPgtos.xsd` | S-1000; receipts from S-1200, S-1202, S-1207 |
| S-1298 | `S1298ReopeningDto` | `packages/domain/src/builders/s1298/builder.ts` | `evtReabreEvPer` | `packages/domain/src/xml/xsd/bundle/evtReabreEvPer.xsd` | S-1000; accepted S-1299 receipt |
| S-1299 | `S1299ClosureDto` | `packages/domain/src/builders/s1299/builder.ts` | `evtFechaEvPer` | `packages/domain/src/xml/xsd/bundle/evtFechaEvPer.xsd` | S-1000; receipts from S-1200, S-1202, S-1207, S-1210 |
| S-2200 | `S2200AdmissionDto` | `packages/domain/src/builders/s2200/builder.ts` | `evtAdmissao` | `packages/domain/src/xml/xsd/bundle/evtAdmissao.xsd` | S-1000, S-1030, S-1050 |

Known A3 DTO follow-ups for S-2200: the DTO lacks explicit address/contact,
sex, marital status, education level, nationality, worker dependents'
`depIRRF`, and cargo-name fields. The active builder currently uses deterministic
defaults where the fixture needs those XML nodes; A3 should widen the contract
before real SGP cutover.

## Public-Benefit and RPPS Events

| Event | Purpose | Active DTO/builder | XML example |
| --- | --- | --- | --- |
| S-2400 | Benefit beneficiary registration | `S2400BeneficiaryRegistrationDto`; `packages/domain/src/builders/s2400/builder.ts` | `templates/golden/builders/s2400.golden.xml` |
| S-2405 | Beneficiary cadastral change | `S2405BeneficiaryChangeDto`; `packages/domain/src/builders/s2405/builder.ts` | `templates/golden/builders/s2405.golden.xml` |
| S-2410 | Benefit start; publishes stable `benefitIdentifier` for S-1207 | `S2410BenefitStartDto`; `packages/domain/src/builders/s2410/builder.ts` | `templates/golden/builders/s2410-retirement.golden.xml` |
| S-2416 | Benefit change | `S2416BenefitChangeDto`; `packages/domain/src/builders/s2416/builder.ts` | `templates/golden/builders/s2416-pension-founder.golden.xml` |
| S-2418 | Benefit reactivation; publishes `reactivatedBenefitReceipt` for S-2298 | `S2418BenefitReactivationDto`; `packages/domain/src/builders/s2418/builder.ts` | `templates/golden/builders/s2418-retirement.golden.xml` |
| S-2420 | Benefit termination | `S2420BenefitTerminationDto`; `packages/domain/src/builders/s2420/builder.ts` | `templates/golden/builders/s2420-pension.golden.xml` |

## Process, Exclusion, and Return Events

| Event | Purpose | Active DTO/builder | XML example |
| --- | --- | --- | --- |
| S-2501 | Labor process tax information; rejects empty tax-base lists and duplicate normalized process numbers | `S2501ProcessTaxDto`; `packages/domain/src/builders/s2501/builder.ts` | `templates/golden/builders/s2501.golden.xml` |
| S-3000 | Event exclusion; DTO carries `originalEventClass`, `originalReceipt`, and `exclusionReason`; routing is in `dispatchExclusionByOriginalClass(dto)` with no `public.esocial_event` reads | `S3000ExclusionDto`; `packages/domain/src/builders/s3000/builder.ts` | `templates/golden/builders/s3000.golden.xml` |
| S-5001 | Social-security contribution totalizer | `packages/domain/src/returns/parsers.ts` | `templates/golden/returns/s5001-totalizer.golden.xml` |
| S-5002 | IRRF totalizer | `packages/domain/src/returns/parsers.ts` | `templates/golden/returns/s5002-totalizer.golden.xml` |
| S-5011 | Employer contribution totalizer | `packages/domain/src/returns/parsers.ts` | `templates/golden/returns/s5011-totalizer.golden.xml` |
| S-5012 | IRRF consolidation totalizer | `packages/domain/src/returns/parsers.ts` | `templates/golden/returns/s5012-totalizer.golden.xml` |
| S-5013 | FGTS totalizer | `packages/domain/src/returns/parsers.ts` | `templates/golden/returns/s5013-totalizer.golden.xml` |

## Blocked and Not-Applicable Events

These event codes were evaluated against the eSocial S-1.3 layout and either
have no XSD binding in the official bundle (blocked pending upstream layout
publication) or are subsumed by another event in the current layout (closed
as not-applicable). When the upstream layout adds a missing binding, the
blocked rows transition to active in a future contract release.

| Event | Status | Rationale |
| --- | --- | --- |
| S-1030 | Blocked — leiaute | Tabela de cargos. No active `evtTabCargo.xsd` binding in the retained S-1.3 XSD bundle. Golden stub retained under `templates/golden/builders/s1030.golden.xml` for reference only. |
| S-1040 | Blocked — leiaute | Tabela de funções. No active `evtTabFuncao.xsd` binding in the retained S-1.3 XSD bundle. Golden stub retained under `templates/golden/builders/s1040.golden.xml` for reference only. |
| S-1060 | Blocked — leiaute | Tabela de ambientes de trabalho. Available golden uses legacy `evtTabAmbiente/v02_05_00`; no current-layout XSD binding available. |
| S-1295 | Blocked — XSD absent | Totalização para pagamento de débitos trabalhistas. XSD not in S-1.3 bundle. |
| S-2250 | Blocked — XSD absent | Aviso prévio (notice of termination). `evtAvPrv.xsd` not in S-1.3 bundle. |
| S-2260 | Blocked — XSD absent | Convocação de trabalhador intermitente. `evtConvocacao.xsd` not in S-1.3 bundle. |
| S-3500 | Closed — Not applicable | Exclusão de eventos não-periódicos. S-3000 (`evtExclusao`) covers all event exclusions in the S-1.3 layout. |
| S-5003 | Blocked — XSD absent | FGTS por trabalhador. Return event; `InfoFGTS` / `retConsultFgts` not in S-1.3 bundle. |

## Out-of-Scope Events

The following events are present in the 2024+ eSocial layouts but are not
planned for this service bus in the current product roadmap. They will be
re-evaluated when DCTFWeb integration is scoped.

| Event | Purpose | Notes |
| --- | --- | --- |
| S-5501 | Totalização de contribuições por estabelecimento (DCTFWeb) | 2024+ layout only; depends on DCTFWeb integration scope. |
| S-5503 | Totalização substitutiva (DCTFWeb) | 2024+ layout only; same dependency. |

## Template Custody

Promoted table builder XML examples are canonicalized under
`docs/templates/golden/builders/` and covered by active tests in
`tests/golden/`.

The remaining unpromoted table XML examples are retained only to document the
S-1030/S-1040/S-1060 blockers. Return XML examples are canonical files under
`docs/templates/golden/returns/`. They should be changed only with intentional
contract updates and matching tests.
The S-50xx fixture set is exercised by `tests/returns/return-parser.test.mjs`;
status publication and PostgreSQL totalizer traceability are covered by
`tests/returns/return-processor.test.mjs` and
`tests/integration/return-postgres.test.mjs`.
