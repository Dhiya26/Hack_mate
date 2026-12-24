import { StudentProfile } from '../types';

export interface DepartmentOption {
  id: string;
  label: string;
  short: string;
  degree: 'BE' | 'B.Tech';
  aliases: string[];
}

export const DEPARTMENT_FILTER_OPTIONS: DepartmentOption[] = [
  {
    id: 'cse',
    label: 'BE – Computer Science and Engineering (CSE)',
    short: 'CSE',
    degree: 'BE',
    aliases: ['cse', 'computer science', 'computer science and engineering', 'be cse', 'be computer science']
  },
  {
    id: 'ece',
    label: 'BE – Electronics and Communication Engineering (ECE)',
    short: 'ECE',
    degree: 'BE',
    aliases: ['ece', 'electronics and communication', 'electronics and communication engineering', 'be ece', 'electronics & communication']
  },
  {
    id: 'eee',
    label: 'BE – Electrical and Electronics Engineering (EEE)',
    short: 'EEE',
    degree: 'BE',
    aliases: ['eee', 'electrical and electronics', 'electrical and electronics engineering', 'be eee', 'electrical & electronics']
  },
  {
    id: 'mech',
    label: 'BE – Mechanical Engineering',
    short: 'MECH',
    degree: 'BE',
    aliases: ['mechanical', 'mechanical engineering', 'be mechanical']
  },
  {
    id: 'civil',
    label: 'BE – Civil Engineering',
    short: 'CIVIL',
    degree: 'BE',
    aliases: ['civil', 'civil engineering', 'be civil']
  },
  {
    id: 'ice',
    label: 'BE – Instrumentation and Control Engineering',
    short: 'ICE',
    degree: 'BE',
    aliases: ['ice', 'instrumentation and control', 'instrumentation & control', 'instrumentation', 'be ice']
  },
  {
    id: 'rai',
    label: 'BE – Robotics and Artificial Intelligence',
    short: 'RAI',
    degree: 'BE',
    aliases: ['robotics and artificial intelligence', 'robotics & artificial intelligence', 'robotics', 'rai', 'be robotics']
  },
  {
    id: 'aids',
    label: 'B.Tech – Artificial Intelligence and Data Science (AI&DS)',
    short: 'AI&DS',
    degree: 'B.Tech',
    aliases: ['artificial intelligence and data science', 'artificial intelligence & data science', 'ai&ds', 'ai and ds', 'aids', 'ai / ds', 'b.tech ai&ds']
  },
  {
    id: 'vlsi',
    label: 'B.Tech – Electronics (VLSI Design and Technology)',
    short: 'VLSI',
    degree: 'B.Tech',
    aliases: ['vlsi', 'vlsi design and technology', 'vlsi design & technology', 'electronics (vlsi', 'electronics engineering (vlsi', 'b.tech vlsi']
  }
];

export const STUDY_YEAR_FILTER_OPTIONS: string[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year'
];

export const HARDWARE_ROLES_OPTIONS: string[] = [
  'Embedded Systems Engineer',
  'IoT Developer',
  'PCB Design Engineer',
  'Circuit Design Engineer',
  'VLSI / Chip Design Engineer',
  'FPGA Developer',
  'Robotics Engineer',
  'Electronics Hardware Engineer',
  'Sensor Integration Engineer',
  'Microcontroller Programmer',
  'Power Electronics Engineer',
  'Hardware Prototyping Engineer',
  '3D Design / CAD Engineer',
  'Testing and Validation Engineer',
  'Signal Processing Engineer'
];

export const SOFTWARE_ROLES_OPTIONS: string[] = [
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'AI / ML Engineer',
  'Data Scientist',
  'Python Developer',
  'Java Developer',
  'App Developer',
  'UI/UX Designer',
  'Cloud / DevOps Engineer',
  'Cybersecurity Engineer',
  'Computer Vision Engineer',
  'Software Testing Engineer'
];

export const ALL_TECHNICAL_ROLES: string[] = [
  ...HARDWARE_ROLES_OPTIONS,
  ...SOFTWARE_ROLES_OPTIONS
];

/**
 * Returns role category: Hardware or Software
 */
export function getRoleCategory(role: string): 'Hardware' | 'Software' {
  if (HARDWARE_ROLES_OPTIONS.includes(role)) return 'Hardware';
  return 'Software';
}

/**
 * Keywords mapped to specific roles for robust matching against student skills,
 * experiences, and projects.
 */
export const ROLE_KEYWORDS_MAP: Record<string, string[]> = {
  'Embedded Systems Engineer': ['embedded systems', 'embedded', 'firmware', 'esp32', 'stm32', 'arm', 'embedded c', 'rtos'],
  'IoT Developer': ['iot', 'internet of things', 'lorawan', 'mqtt', 'esp8266', 'nodemcu', 'sensors', 'zigbee'],
  'PCB Design Engineer': ['pcb design', 'pcb', 'kicad', 'altium', 'eagle', 'schematic', 'gerber', 'layout'],
  'Circuit Design Engineer': ['circuit design', 'circuit simulation', 'spice', 'analog circuit', 'digital circuit', 'multisim'],
  'VLSI / Chip Design Engineer': ['vlsi', 'chip design', 'verilog', 'systemverilog', 'asic', 'cadence', 'synopsys', 'rtl'],
  'FPGA Developer': ['fpga', 'xilinx', 'vivado', 'verilog', 'vhdl', 'altera', 'quartus', 'fpga developer'],
  'Robotics Engineer': ['robotics', 'ros', 'ros2', 'gazebo', 'kinematics', 'lidar', 'slam', 'robot'],
  'Electronics Hardware Engineer': ['hardware', 'electronics hardware', 'breadboard', 'soldering', 'microelectronics'],
  'Sensor Integration Engineer': ['sensor integration', 'sensor', 'i2c', 'spi', 'uart', 'adc', 'imu', 'calibration'],
  'Microcontroller Programmer': ['microcontroller', 'microcontroller programmer', 'avr', 'pic', 'c and c++', 'arduino'],
  'Power Electronics Engineer': ['power electronics', 'inverter', 'converter', 'bms', 'battery management', 'power supply', 'smps'],
  'Hardware Prototyping Engineer': ['hardware prototyping', 'rapid prototyping', 'prototyping', 'breadboarding', 'makerspace'],
  '3D Design / CAD Engineer': ['3d design', 'cad', 'solidworks', 'fusion 360', '3d printing', 'autocad', 'ansys'],
  'Testing and Validation Engineer': ['testing and validation', 'hardware testing', 'validation', 'qa', 'oscilloscope', 'multimeter'],
  'Signal Processing Engineer': ['signal processing', 'dsp', 'filter', 'matlab', 'fft', 'audio processing', 'digital signal'],
  'Frontend Developer': ['frontend', 'frontend developer', 'react', 'next.js', 'vue', 'angular', 'html', 'css', 'javascript', 'tailwind'],
  'Backend Developer': ['backend', 'backend developer', 'node.js', 'fastapi', 'express', 'django', 'spring', 'go', 'sql', 'postgresql'],
  'Full-Stack Developer': ['full-stack', 'full-stack developer', 'fullstack', 'mern', 'mean'],
  'AI / ML Engineer': ['ai / ml', 'ai/ml', 'machine learning', 'deep learning', 'pytorch', 'tensorflow', 'llm', 'transformer'],
  'Data Scientist': ['data scientist', 'data science', 'pandas', 'numpy', 'scikit-learn', 'data analytics', 'jupyter'],
  'Python Developer': ['python', 'python developer'],
  'Java Developer': ['java', 'java developer', 'spring boot', 'jvm'],
  'App Developer': ['app developer', 'flutter', 'react native', 'android', 'ios', 'swift', 'kotlin', 'mobile'],
  'UI/UX Designer': ['ui/ux', 'ui / ux', 'ui/ux designer', 'figma', 'design systems', 'wireframing', 'user research'],
  'Cloud / DevOps Engineer': ['cloud', 'devops', 'aws', 'docker', 'kubernetes', 'gcp', 'azure', 'ci/cd', 'terraform'],
  'Cybersecurity Engineer': ['cybersecurity', 'infosec', 'penetration testing', 'ethical hacking', 'network security', 'cryptography'],
  'Computer Vision Engineer': ['computer vision', 'opencv', 'yolo', 'yolov8', 'image processing', 'object detection'],
  'Software Testing Engineer': ['software testing', 'qa engineer', 'selenium', 'cypress', 'jest', 'unit testing']
};

/**
 * Checks if a student's department matches any of the selected department labels.
 */
export function matchesDepartment(
  studentDept: string | undefined,
  selectedDeptLabels: string[]
): boolean {
  if (!selectedDeptLabels || selectedDeptLabels.length === 0) return true;
  if (!studentDept) return false;

  const raw = studentDept.toLowerCase().trim();

  return selectedDeptLabels.some(label => {
    // 1. Direct label match
    if (studentDept.trim() === label.trim()) return true;

    // 2. Lookup department option definition
    const option = DEPARTMENT_FILTER_OPTIONS.find(opt => opt.label === label);
    if (!option) {
      return raw.includes(label.toLowerCase());
    }

    // 3. Match against short code (e.g. CSE, ECE, AI&DS)
    if (raw === option.short.toLowerCase()) return true;

    // 4. Match against any registered aliases
    return option.aliases.some(alias => raw.includes(alias.toLowerCase()));
  });
}

/**
 * Checks if a student's academic year matches any of the selected study years.
 */
export function matchesStudyYear(
  studentYear: string | undefined,
  selectedYears: string[]
): boolean {
  if (!selectedYears || selectedYears.length === 0) return true;
  if (!studentYear) return false;

  const s = studentYear.toLowerCase().trim();

  return selectedYears.some(targetYear => {
    const t = targetYear.toLowerCase().trim();
    if (s === t) return true;

    // Extract digits to match "2nd Year" with "2", "2nd", etc.
    const targetDigit = t.match(/\d+/)?.[0];
    const studentDigit = s.match(/\d+/)?.[0];
    if (targetDigit && studentDigit && targetDigit === studentDigit) {
      return true;
    }

    return s.includes(t);
  });
}

/**
 * Checks if a student matches any of the selected technical roles.
 * Matches across preferredRoles, skills, and projects.
 */
export function matchesTechnicalRole(
  student: StudentProfile,
  selectedRoles: string[]
): boolean {
  if (!selectedRoles || selectedRoles.length === 0) return true;

  return selectedRoles.some(role => {
    const normRole = role.toLowerCase().trim();

    // 1. Check student's preferredRoles
    if (student.preferredRoles && student.preferredRoles.length > 0) {
      const matchInPreferred = student.preferredRoles.some(r => {
        const nr = r.toLowerCase().trim();
        return nr === normRole || nr.includes(normRole) || normRole.includes(nr);
      });
      if (matchInPreferred) return true;
    }

    // 2. Check student's skills
    const skillsList: string[] = (student.skills || []).map((s: any) => {
      if (typeof s === 'string') return s.toLowerCase();
      return (s?.name || '').toLowerCase();
    });

    const keywords = ROLE_KEYWORDS_MAP[role] || [normRole];
    const matchInSkills = keywords.some(kw =>
      skillsList.some(skill => skill.includes(kw) || kw.includes(skill))
    );
    if (matchInSkills) return true;

    // 3. Check student's projects and experiences
    const projectRoles = (student.projects || []).map((p: any) =>
      String(p.role || p.title || p.projectName || '').toLowerCase()
    );
    const expRoles = (student.experiences || []).map((e: any) =>
      String(e.role || e.association || '').toLowerCase()
    );
    const allHistory = [...projectRoles, ...expRoles];

    const matchInHistory = keywords.some(kw =>
      allHistory.some(item => item.includes(kw))
    );
    if (matchInHistory) return true;

    return false;
  });
}
