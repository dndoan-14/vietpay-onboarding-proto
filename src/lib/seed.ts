// All data here is fake.
export const seed = {
  merchant: { owner: 'Đoàn Đình Dương', shortName: 'anh Dương', initials: 'DĐ' },
  ocrResult: {
    businessName: { value: 'Moba Home', confidence: 'high' },
    regNumber: { value: '41K8 012345', confidence: 'high' },
    address: {
      value: '59 Võ Nguyên Giáp, phường Thủ Đức, TP. Hồ Chí Minh',
      confidence: 'low',
      reason: 'Ảnh hơi mờ, xem lại',
    },
    category: { value: 'Cà phê, đồ uống' },
  },
  expectedResultDate: 'thứ Tư, 9/12',
} as const;
