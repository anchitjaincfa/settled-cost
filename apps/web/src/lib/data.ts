export type Job={id:string;episode:string;subject:string;state:string;handled:string;cost:string;basis:string;maturity:string;gaps:number;retries:number;model:string;duration:string;assurance:string};
export const asOf="October 31, 2026 · 23:59 UTC";
export const cohort="AI-touched support episodes opened Sep 1–30, 2026";
export const stats={fullyLoaded:"$6.84",settled:118,spend:"$807.44",provisional:14,open:11,gaps:7,recurrence:"6.2%"};
export const jobs:Job[]=[
{id:"JOB-1048",episode:"EP-7821",subject:"Duplicate charge after plan upgrade",state:"Settled",handled:"AI only",cost:"$4.21",basis:"Composite",maturity:"Mature",gaps:0,retries:1,model:"Nova 3.2",duration:"1m 42s",assurance:"Helpdesk event + simulated invoice"},
{id:"JOB-1047",episode:"EP-7818",subject:"Export stalled at 92 percent",state:"Open",handled:"AI → human",cost:"$18.76",basis:"Composite",maturity:"Outcome immature",gaps:0,retries:3,model:"Atlas Pro",duration:"18m 06s",assurance:"Late qualifying reopen; prior settlement restated"},
{id:"JOB-1046",episode:"EP-7815",subject:"Change billing email",state:"Settled",handled:"AI only",cost:"$1.09",basis:"Invoice allocated",maturity:"Mature",gaps:0,retries:0,model:"Nova Mini",duration:"38s",assurance:"Helpdesk event + simulated invoice"},
{id:"JOB-1045",episode:"EP-7813",subject:"SSO metadata mismatch",state:"Open",handled:"AI → human",cost:"$23.44",basis:"Composite",maturity:"Outcome immature",gaps:1,retries:2,model:"Atlas Pro",duration:"42m 19s",assurance:"Source watermark behind"},
{id:"JOB-1044",episode:"EP-7811",subject:"Webhook signature rejected",state:"Settled",handled:"AI only",cost:"$7.31",basis:"Invoice allocated",maturity:"Mature",gaps:0,retries:2,model:"Nova 3.2",duration:"4m 12s",assurance:"Helpdesk event + simulated invoice"},
{id:"JOB-1043",episode:"EP-7809",subject:"Cancel workspace with pending credit",state:"Provisional",handled:"AI → human",cost:"$11.86",basis:"Composite",maturity:"Reopen window",gaps:0,retries:1,model:"Atlas Pro",duration:"12m 51s",assurance:"Resolution reported; 4 days remain"},
{id:"JOB-1042",episode:"EP-7806",subject:"API usage discrepancy",state:"Settled",handled:"Human assisted",cost:"$15.92",basis:"Composite",maturity:"Mature",gaps:0,retries:4,model:"Atlas Pro",duration:"27m 30s",assurance:"Helpdesk event + simulated invoice"},
{id:"JOB-1041",episode:"EP-7802",subject:"Invite email never arrived",state:"Settled",handled:"AI only",cost:"$2.04",basis:"Invoice allocated",maturity:"Mature",gaps:0,retries:0,model:"Nova Mini",duration:"56s",assurance:"Helpdesk event + simulated invoice"}];
export const ledger=[
{id:"LE-9018",time:"Oct 31 21:14",job:"JOB-1048",component:"Model",basis:"Invoice allocated",detail:"Nova 3.2 · input/output/cache",amount:"$1.62"},
{id:"LE-9019",time:"Oct 31 21:15",job:"JOB-1048",component:"Tool",basis:"List estimate",detail:"Billing lookup · 2 calls",amount:"$0.34"},
{id:"LE-9020",time:"Oct 31 21:16",job:"JOB-1048",component:"Shared",basis:"Shared allocation",detail:"September platform allocation",amount:"$2.25"},
{id:"LE-8981",time:"Oct 30 16:04",job:"JOB-1047",component:"Model",basis:"Invoice allocated",detail:"Atlas Pro · 4 attempts",amount:"$7.48"},
{id:"LE-8982",time:"Oct 30 16:19",job:"JOB-1047",component:"Labor",basis:"Assumed labor",detail:"Tier 2 role rate · 9 min",amount:"$9.00"},
{id:"LE-8983",time:"Oct 30 16:20",job:"JOB-1047",component:"Shared",basis:"Shared allocation",detail:"September platform allocation",amount:"$2.28"},
{id:"LE-8912",time:"Oct 28 10:02",job:"Unattributed",component:"Model",basis:"List estimate",detail:"Missing ticket correlation",amount:"$12.66"}];
export const trace=[
{name:"Classify intent",start:0,width:18,cost:"$0.18",status:"ok"},
{name:"Fetch billing history",start:20,width:14,cost:"$0.09",status:"ok"},
{name:"Draft resolution",start:36,width:25,cost:"$0.61",status:"error"},
{name:"Retry with full history",start:63,width:30,cost:"$0.83",status:"ok"},
{name:"Update ticket",start:94,width:6,cost:"$0.03",status:"ok"}];
export const series=[5.92,6.18,5.76,6.41,6.02,6.59,6.84];
export const mix=[
{label:"Provider cost · invoice allocated",value:"$412.08",pct:51,tone:"green"},
{label:"Role-level labor · assumed",value:"$214.50",pct:27,tone:"blue"},
{label:"Tools · list estimate",value:"$96.36",pct:12,tone:"amber"},
{label:"Shared + unattributed · allocated",value:"$84.50",pct:10,tone:"gray"}];
