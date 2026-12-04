import { DISTRICTS } from './data';

/** Form definitions for the District Mineral Foundation, Chandrapur procurement documents —
 *  Material Request → Request for Quotation → Purchase Order → Purchase Receipt. */

export type FieldType = 'data' | 'select' | 'date' | 'datetime' | 'currency' | 'percent' | 'int' | 'float' | 'check' | 'textarea';
export interface FieldDef { name: string; label: string; type: FieldType; options?: string[]; required?: boolean; placeholder?: string; col?: 1 | 2 }
export interface SectionDef { title: string; fields: FieldDef[] }
export interface ItemCol { key: string; label: string; type: 'text' | 'num' | 'currency' }
export interface FormDef {
  key: string; name: string; series: string; icon: string; source?: string;
  sections: SectionDef[];
  items?: { label: string; columns: ItemCol[]; computeAmount?: boolean };
  photos?: boolean;
}

const DISTRICT_OPTS = DISTRICTS.map((d) => d.name);
const SUPPLIERS = ['M/s Chanda Suppliers Pvt Ltd', 'Vidarbha Agro Industries', 'Nagpur Medical Equipments', 'SHG Federation — Chandrapur', 'Chandrapur Infra Works Ltd'];
const PROGRAMMES = ['DMF Annual Action Plan 2026-27', 'PMKKKY High-Priority Sectors', 'Perspective Plan 2026-31'];
const INTERVENTIONS = ['Drinking Water', 'Health', 'Nutrition', 'Education', 'Livelihood', 'Sanitation', 'Irrigation'];
const BUDGET_HEADS = ['High-Priority — Drinking Water', 'High-Priority — Health', 'High-Priority — Nutrition', 'Other — Infrastructure', 'Other — Environment'];
const SOURCE_MR = ['CDMF-MR-2026-00012', 'CDMF-MR-2026-00018', 'CDMF-MR-2026-00021'];
const SOURCE_RFQ = ['CDMF-RFQ-2026-00007', 'CDMF-RFQ-2026-00009'];
const SOURCE_SQ = ['CDMF-SQ-2026-00005', 'CDMF-SQ-2026-00008'];
const SOURCE_PO = ['CDMF-PO-2026-00003', 'CDMF-PO-2026-00006'];

export const FORMS: Record<string, FormDef> = {
  mr: {
    key: 'mr', name: 'Material Request', series: 'CDMF-MR-.YYYY.-', icon: 'doc',
    sections: [
      { title: 'Request', fields: [
        { name: 'request_date', label: 'Request Date', type: 'date', required: true },
        { name: 'urgency', label: 'Urgency', type: 'select', options: ['Normal', 'Urgent', 'Emergency'], required: true },
        { name: 'request_level', label: 'Request Level', type: 'select', options: ['Village', 'Gram Panchayat', 'Block', 'District'], required: true },
        { name: 'procurement_type', label: 'Procurement Type', type: 'select', options: ['Goods', 'Works / Construction', 'Services', 'Consultancy'], required: true },
        { name: 'procurement_level', label: 'Procurement Level', type: 'select', options: ['Village', 'Gram Panchayat', 'Block', 'District', 'State'], required: true },
      ] },
      { title: 'Programme & Location', fields: [
        { name: 'programme_stream', label: 'Programme / Stream', type: 'select', options: PROGRAMMES, required: true },
        { name: 'intervention', label: 'Intervention / Activity', type: 'select', options: INTERVENTIONS },
        { name: 'district', label: 'District', type: 'select', options: DISTRICT_OPTS, required: true },
        { name: 'block', label: 'Block', type: 'data', placeholder: 'e.g. Katghora' },
      ] },
      { title: 'Budget', fields: [
        { name: 'budget_head', label: 'Budget Head / Cost Centre', type: 'select', options: BUDGET_HEADS, required: true },
        { name: 'total_estimated_amount', label: 'Total Estimated Amount', type: 'currency' },
        { name: 'budget_reviewer_remarks', label: 'Reviewer Remarks', type: 'textarea', col: 2 },
      ] },
    ],
    items: { label: 'Material Requirements', computeAmount: true, columns: [
      { key: 'material', label: 'Material / Item', type: 'text' }, { key: 'unit', label: 'Unit', type: 'text' },
      { key: 'qty', label: 'Quantity', type: 'num' }, { key: 'rate', label: 'Estimated Rate (₹)', type: 'currency' }, { key: 'amount', label: 'Amount (₹)', type: 'currency' },
    ] },
  },

  rfq: {
    key: 'rfq', name: 'Request for Quotation (RFQ)', series: 'CDMF-RFQ-.YYYY.-', icon: 'doc', source: 'Material Request',
    sections: [
      { title: 'RFQ', fields: [
        { name: 'linked_mecdm_mr', label: 'Source Material Request', type: 'select', options: SOURCE_MR, required: true },
        { name: 'procurement_method', label: 'Procurement Method', type: 'select', options: ['Quotation-Based', 'Limited Tender', 'Open Tender'], required: true },
        { name: 'evaluation_mode', label: 'Evaluation Mode', type: 'select', options: ['Simple (L1)', 'Two-Stage (Technical + Commercial)'], required: true },
        { name: 'tender_notice_number', label: 'Tender Notice #', type: 'data' },
      ] },
      { title: 'Timeline', fields: [
        { name: 'publication_date', label: 'Publication Date', type: 'date' },
        { name: 'submission_deadline', label: 'Submission Deadline', type: 'datetime', required: true },
        { name: 'pre_bid_meeting_date', label: 'Pre-bid Meeting', type: 'datetime' },
      ] },
      { title: 'Evaluation & EMD', fields: [
        { name: 'technical_weightage', label: 'Technical Weightage', type: 'percent' },
        { name: 'commercial_weightage', label: 'Commercial Weightage', type: 'percent' },
        { name: 'estimated_value', label: 'Estimated Value', type: 'currency' },
        { name: 'emd_required', label: 'EMD Required', type: 'check' },
        { name: 'emd_amount', label: 'EMD Amount', type: 'currency' },
      ] },
    ],
    items: { label: 'Invited Suppliers', columns: [
      { key: 'supplier', label: 'Supplier', type: 'text' }, { key: 'email', label: 'Email', type: 'text' }, { key: 'status', label: 'Status', type: 'text' },
    ] },
  },

  po: {
    key: 'po', name: 'Purchase Order', series: 'CDMF-PO-.YYYY.-', icon: 'cart', source: 'Supplier Quotation',
    sections: [
      { title: 'Order', fields: [
        { name: 'linked_supplier_quotation', label: 'Source Supplier Quotation', type: 'select', options: SOURCE_SQ, required: true },
        { name: 'supplier', label: 'Supplier', type: 'select', options: SUPPLIERS, required: true },
        { name: 'po_date', label: 'PO Date', type: 'date', required: true },
        { name: 'linked_mecdm_rfq', label: 'Linked Request for Quotation', type: 'select', options: SOURCE_RFQ },
        { name: 'service_po', label: 'Service PO', type: 'check' },
        { name: 'completion_basis', label: 'Completion Basis', type: 'select', options: ['Milestone-Based', 'Time-Based', 'Delivery-Based'] },
      ] },
      { title: 'Commercial Terms', fields: [
        { name: 'delivery_terms', label: 'Delivery Terms', type: 'select', options: ['Ex-Works', 'FOB', 'CIF', 'DDP', 'Site Delivery'] },
        { name: 'advance_required', label: 'Advance Required', type: 'check' },
        { name: 'advance_percent', label: 'Advance %', type: 'percent' },
        { name: 'retention_percent', label: 'Retention %', type: 'percent' },
        { name: 'lD_clause_active', label: 'Liquidated Damages Active', type: 'check' },
        { name: 'lD_rate_per_day', label: 'LD Rate / day %', type: 'percent' },
        { name: 'special_instructions', label: 'Special Instructions', type: 'textarea', col: 2 },
      ] },
    ],
    items: { label: 'Order Items', computeAmount: true, columns: [
      { key: 'item', label: 'Item', type: 'text' }, { key: 'unit', label: 'Unit', type: 'text' },
      { key: 'qty', label: 'Quantity', type: 'num' }, { key: 'rate', label: 'Rate (₹)', type: 'currency' }, { key: 'amount', label: 'Amount (₹)', type: 'currency' },
    ] },
  },

  pr: {
    key: 'pr', name: 'Purchase Receipt', series: 'CDMF-PR-.YYYY.-', icon: 'check', source: 'Purchase Order', photos: true,
    sections: [
      { title: 'Receipt', fields: [
        { name: 'linked_purchase_order', label: 'Source Purchase Order', type: 'select', options: SOURCE_PO, required: true },
        { name: 'supplier', label: 'Supplier', type: 'select', options: SUPPLIERS },
        { name: 'receipt_date', label: 'Receipt Date', type: 'date', required: true },
        { name: 'three_way_match_status', label: '3-Way Match', type: 'select', options: ['Pending', 'Pass', 'Fail'] },
      ] },
      { title: 'Delivery', fields: [
        { name: 'delivery_challan_number', label: 'Delivery Challan #', type: 'data' },
        { name: 'dispatch_date', label: 'Dispatch Date', type: 'date' },
        { name: 'expected_delivery_date', label: 'Expected Delivery', type: 'date' },
        { name: 'actual_delivery_date', label: 'Actual Delivery', type: 'date', required: true },
        { name: 'delivery_delay_days', label: 'Delivery Delay (days)', type: 'int' },
      ] },
      { title: 'Site verification', fields: [
        { name: 'receipt_at_destination_level', label: 'Receipt at Destination (village/site)', type: 'check' },
        { name: 'gps_location_text', label: 'GPS Location (lat, lng)', type: 'data', placeholder: '22.35, 82.68' },
        { name: 'receiving_person_name', label: 'Receiving Person Name', type: 'data', required: true },
        { name: 'receiving_person_designation', label: 'Designation', type: 'data' },
        { name: 'receiving_person_contact', label: 'Contact #', type: 'data' },
      ] },
    ],
  },

};

export const FORM_ORDER = ['mr', 'rfq', 'po', 'pr'];
