import { Branch, User, InspectionSection } from './types';

export const USERS: User[] = [
  { id: 'u2', name: 'Mariam', email: 'mariam.cartelcoffeeroasters@gmail.com', role: 'Director of Operations' },
  { id: 'u3', name: 'Ray', email: 'ray.abouraya@gmail.com', role: 'Customer Relations Manager' },
  { id: 'u4', name: 'Jawdat', email: 'jawdatghannam29@gmail.com', role: 'OWNER' },
  { id: 'u6', name: 'MR NASSER', email: 'na.almaskri@gmail.com', role: 'OWNER' },
];

export const BRANCHES: Branch[] = [
  { id: 'b1', name: 'Al Ain', supervisorId: 'u6', supervisorName: 'Jawdat' },
  { id: 'b2', name: 'Khalifa', supervisorId: 'u7', supervisorName: 'Joy' },
  { id: 'b3', name: 'Al Qana', supervisorId: 'u8', supervisorName: 'Charm' },
  { id: 'b4', name: 'Al Bateen', supervisorId: 'u9', supervisorName: 'PK' },
  { id: 'b5', name: 'Marina', supervisorId: 'u10', supervisorName: 'Miraj' },
  { id: 'b6', name: 'MIRDIF', supervisorId: 'u11', supervisorName: 'Nawaraj' },
];

export const DEFAULT_SECTIONS: InspectionSection[] = [
  {
    id: 's1',
    title: '1 Coffee Service',
    items: [
      { id: 'i1_1', name: 'Coffee Serving Time' },
      { id: 'i1_4', name: 'Coffee Taste' },
      { id: 'i1_5', name: 'Latte Art' },
    ]
  },
  {
    id: 's2',
    title: '2 Kitchen',
    items: [
      { id: 'i2_1', name: 'Food Serving Time' },
      { id: 'i2_2', name: 'Food Quality' },
      { id: 'i2_4', name: 'Food Presentation' },
    ]
  },
  {
    id: 's3',
    title: '3 Customer Experience',
    items: [
      { id: 'i3_1', name: 'Greeting' },
      { id: 'i3_2', name: 'Smile' },
      { id: 'i3_4', name: 'Upselling' },
      { id: 'i3_5', name: 'Menu Knowledge' },
      { id: 'i3_6', name: 'Customer Satisfaction' },
      { id: 'i3_7', name: 'Customer Comments' },
      { id: 'i3_8', name: 'Customer Complaints' },
    ]
  },
  {
    id: 's4',
    title: '4 Clean over all',
    items: [
      { id: 'i4_1', name: 'Bar' },
      { id: 'i4_2', name: 'Toilets' },
      { id: 'i4_3', name: 'Dining Area' },
      { id: 'i4_4', name: 'Floor' },
      { id: 'i4_8', name: 'Tables' },
      { id: 'i4_9', name: 'Chairs' },
      { id: 'i4_11', name: 'Stairs' },
      { id: 'i4_14', name: 'Trash Area' },
    ]
  },
  {
    id: 's5',
    title: '5 Food Safety',
    items: [
      { id: 'i5_2', name: 'Gloves' },
      { id: 'i5_3', name: 'Hair Net' },
      { id: 'i5_5', name: 'Expiry Dates' },
    ]
  },
  {
    id: 's6',
    title: '6 Coffee Station',
    items: [
      { id: 'i6_1', name: 'Espresso Machine' },
      { id: 'i6_3', name: 'Milk Fridge' },
      { id: 'i6_6', name: 'Calibration' },
    ]
  },
  {
    id: 's7',
    title: '7 Team Appearance',
    items: [
      { id: 'i7_1', name: 'Uniform' },
      { id: 'i7_2', name: 'Name Tag' },
      { id: 'i7_3', name: 'Personal Hygiene' },
      { id: 'i7_4', name: 'Professional Look' },
    ]
  },
  
];
