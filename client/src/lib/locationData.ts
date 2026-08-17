export interface DistrictOption {
  name: string;
  regionKey: string;
}

export interface StateOption {
  state: string;
  stateHi: string;
  defaultRegionKey: string;
  districts: DistrictOption[];
}

export const STATES_DATA: StateOption[] = [
  {
    state: 'Punjab',
    stateHi: 'पंजाब',
    defaultRegionKey: 'punjab_indogangetic',
    districts: [
      { name: 'Ludhiana', regionKey: 'punjab_indogangetic' },
      { name: 'Amritsar', regionKey: 'punjab_indogangetic' },
      { name: 'Patiala', regionKey: 'punjab_indogangetic' },
      { name: 'Jalandhar', regionKey: 'punjab_indogangetic' },
      { name: 'Bathinda', regionKey: 'punjab_indogangetic' },
      { name: 'Sangrur', regionKey: 'punjab_indogangetic' },
    ],
  },
  {
    state: 'Haryana',
    stateHi: 'हरियाणा',
    defaultRegionKey: 'haryana_indogangetic',
    districts: [
      { name: 'Karnal', regionKey: 'haryana_indogangetic' },
      { name: 'Ambala', regionKey: 'haryana_indogangetic' },
      { name: 'Hisar', regionKey: 'haryana_indogangetic' },
      { name: 'Rohtak', regionKey: 'haryana_indogangetic' },
      { name: 'Sirsa', regionKey: 'haryana_indogangetic' },
      { name: 'Kurukshetra', regionKey: 'haryana_indogangetic' },
    ],
  },
  {
    state: 'Uttar Pradesh',
    stateHi: 'उत्तर प्रदेश',
    defaultRegionKey: 'up_central',
    districts: [
      { name: 'Kanpur Nagar', regionKey: 'up_central' },
      { name: 'Lucknow', regionKey: 'up_central' },
      { name: 'Varanasi', regionKey: 'up_central' },
      { name: 'Prayagraj', regionKey: 'up_central' },
      { name: 'Bareilly', regionKey: 'up_central' },
      { name: 'Agra', regionKey: 'up_central' },
    ],
  },
  {
    state: 'Madhya Pradesh',
    stateHi: 'मध्य प्रदेश',
    defaultRegionKey: 'mp_malwa',
    districts: [
      { name: 'Indore', regionKey: 'mp_malwa' },
      { name: 'Ujjain', regionKey: 'mp_malwa' },
      { name: 'Dewas', regionKey: 'mp_malwa' },
      { name: 'Dhar', regionKey: 'mp_malwa' },
      { name: 'Ratlam', regionKey: 'mp_malwa' },
      { name: 'Bhopal', regionKey: 'mp_malwa' },
    ],
  },
  {
    state: 'Maharashtra',
    stateHi: 'महाराष्ट्र',
    defaultRegionKey: 'maharashtra_desh',
    districts: [
      { name: 'Pune', regionKey: 'maharashtra_desh' },
      { name: 'Satara', regionKey: 'maharashtra_desh' },
      { name: 'Solapur', regionKey: 'maharashtra_desh' },
      { name: 'Nashik', regionKey: 'maharashtra_desh' },
      { name: 'Ahmednagar', regionKey: 'maharashtra_desh' },
      { name: 'Kolhapur', regionKey: 'maharashtra_desh' },
    ],
  },
  {
    state: 'Rajasthan',
    stateHi: 'राजस्थान',
    defaultRegionKey: 'rajasthan_semiarid',
    districts: [
      { name: 'Jaipur', regionKey: 'rajasthan_semiarid' },
      { name: 'Jodhpur', regionKey: 'rajasthan_semiarid' },
      { name: 'Bikaner', regionKey: 'rajasthan_semiarid' },
      { name: 'Barmer', regionKey: 'rajasthan_semiarid' },
      { name: 'Ajmer', regionKey: 'rajasthan_semiarid' },
      { name: 'Nagaur', regionKey: 'rajasthan_semiarid' },
    ],
  },
  {
    state: 'West Bengal',
    stateHi: 'पश्चिम बंगाल',
    defaultRegionKey: 'wb_gangetic',
    districts: [
      { name: 'Hooghly', regionKey: 'wb_gangetic' },
      { name: 'Bardhaman', regionKey: 'wb_gangetic' },
      { name: 'Nadia', regionKey: 'wb_gangetic' },
      { name: 'Murshidabad', regionKey: 'wb_gangetic' },
      { name: 'Birbhum', regionKey: 'wb_gangetic' },
    ],
  },
  {
    state: 'Tamil Nadu',
    stateHi: 'तमिलनाडु',
    defaultRegionKey: 'tn_cauvery',
    districts: [
      { name: 'Thanjavur', regionKey: 'tn_cauvery' },
      { name: 'Tiruvarur', regionKey: 'tn_cauvery' },
      { name: 'Nagapattinam', regionKey: 'tn_cauvery' },
      { name: 'Cuddalore', regionKey: 'tn_cauvery' },
      { name: 'Tiruchirappalli', regionKey: 'tn_cauvery' },
    ],
  },
  {
    state: 'Chhattisgarh',
    stateHi: 'छत्तीसगढ़',
    defaultRegionKey: 'chhattisgarh_central',
    districts: [
      { name: 'Raipur', regionKey: 'chhattisgarh_central' },
      { name: 'Durg', regionKey: 'chhattisgarh_central' },
      { name: 'Bilaspur', regionKey: 'chhattisgarh_central' },
      { name: 'Korba', regionKey: 'chhattisgarh_central' },
      { name: 'Rajnandgaon', regionKey: 'chhattisgarh_central' },
      { name: 'Jagdalpur', regionKey: 'chhattisgarh_central' },
    ],
  },
  {
    state: 'Gujarat',
    stateHi: 'गुजरात',
    defaultRegionKey: 'gujarat_saurashtra',
    districts: [
      { name: 'Rajkot', regionKey: 'gujarat_saurashtra' },
      { name: 'Junagadh', regionKey: 'gujarat_saurashtra' },
      { name: 'Bhavnagar', regionKey: 'gujarat_saurashtra' },
      { name: 'Jamnagar', regionKey: 'gujarat_saurashtra' },
      { name: 'Amreli', regionKey: 'gujarat_saurashtra' },
      { name: 'Ahmedabad', regionKey: 'gujarat_saurashtra' },
    ],
  },
  {
    state: 'Bihar',
    stateHi: 'बिहार',
    defaultRegionKey: 'bihar_north',
    districts: [
      { name: 'Patna', regionKey: 'bihar_north' },
      { name: 'Muzaffarpur', regionKey: 'bihar_north' },
      { name: 'Bhagalpur', regionKey: 'bihar_north' },
      { name: 'Gaya', regionKey: 'bihar_north' },
      { name: 'Darbhanga', regionKey: 'bihar_north' },
      { name: 'Samastipur', regionKey: 'bihar_north' },
    ],
  },
  {
    state: 'Karnataka',
    stateHi: 'कर्नाटक',
    defaultRegionKey: 'karnataka_deccan',
    districts: [
      { name: 'Bengaluru Rural', regionKey: 'karnataka_deccan' },
      { name: 'Mysuru', regionKey: 'karnataka_deccan' },
      { name: 'Mandya', regionKey: 'karnataka_deccan' },
      { name: 'Hassan', regionKey: 'karnataka_deccan' },
      { name: 'Tumakuru', regionKey: 'karnataka_deccan' },
      { name: 'Belagavi', regionKey: 'karnataka_deccan' },
    ],
  },
];
