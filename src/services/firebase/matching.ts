import { StudentProfile, Team, MatchScoreResult } from '../../types';

/**
 * Intelligent Matching Engine
 * 
 * Weights:
 * - Complementary technical skills: 30%
 * - Shared project interests: 25%
 * - Preferred role compatibility: 20%
 * - Availability compatibility: 15%
 * - Relevant project experience: 10%
 */

function getSafeSkillNames(skills: any[]): string[] {
  return (skills || [])
    .map(s => {
      if (typeof s === 'string') return s.toLowerCase().trim();
      if (s && typeof s === 'object' && typeof s.name === 'string') return s.name.toLowerCase().trim();
      return '';
    })
    .filter(Boolean);
}

export function calculateStudentToTeamMatch(
  student: StudentProfile,
  team: Team
): MatchScoreResult {
  const isIncompleteProfile = !student.skills?.length || !student.interests?.length || !student.preferredRoles?.length;

  const studentSkillNames = getSafeSkillNames(student.skills);
  const requiredSkills = (team.requiredSkills || []).map(s => s.toLowerCase().trim());

  // 1. Skill Compatibility (30%)
  // Measures both direct coverage of team requirements AND complementary technical skill breadth
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  const complementarySkills: string[] = [];

  requiredSkills.forEach(req => {
    const found = studentSkillNames.find(s => s.includes(req) || req.includes(s));
    if (found) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  });

  // Additional skills student brings that the team doesn't explicitly require but complement the project
  studentSkillNames.forEach(s => {
    if (!requiredSkills.some(req => s.includes(req) || req.includes(s))) {
      complementarySkills.push(s);
    }
  });

  let skillScore = 0;
  if (requiredSkills.length > 0) {
    const coverageRatio = matchedSkills.length / requiredSkills.length;
    const bonusComplementary = Math.min(complementarySkills.length * 10, 25);
    skillScore = Math.min(100, Math.round((coverageRatio * 80) + bonusComplementary));
  } else {
    skillScore = 70;
  }

  // 2. Shared Project Interests (25%)
  const studentInterests = (student.interests || []).map(i => i.toLowerCase().trim());
  const teamCategory = (team.category || '').toLowerCase().trim();
  const teamTitleAndDesc = `${team.projectTitle} ${team.description}`.toLowerCase();

  let interestMatches = 0;
  studentInterests.forEach(interest => {
    if (teamCategory.includes(interest) || interest.includes(teamCategory) || teamTitleAndDesc.includes(interest)) {
      interestMatches += 1;
    }
  });

  const interestScore = studentInterests.length > 0
    ? Math.min(100, Math.round((interestMatches / Math.max(1, studentInterests.length)) * 100) + (interestMatches > 0 ? 30 : 0))
    : 40;

  // 3. Preferred Role Compatibility (20%)
  const openRoleTitles = (team.openRoles || [])
    .filter(r => r.status === 'open')
    .map(r => r.title.toLowerCase().trim());

  const studentRoles = (student.preferredRoles || []).map(r => r.toLowerCase().trim());

  let roleScore = 0;
  let matchingRoleTitle: string | null = null;

  studentRoles.forEach(r => {
    const matched = openRoleTitles.find(openTitle => openTitle.includes(r) || r.includes(openTitle));
    if (matched) {
      roleScore = 100;
      matchingRoleTitle = matched;
    }
  });

  if (roleScore === 0 && openRoleTitles.length > 0) {
    // Partial role match if general tech domain matches
    roleScore = 40;
  } else if (openRoleTitles.length === 0) {
    roleScore = 60;
  }

  // 4. Availability Compatibility (15%)
  let availabilityScore = 60;
  const hours = student.availability?.hoursPerWeek || 0;
  const status = student.availability?.status;

  if (status === 'Looking for Team' || status === 'Available') {
    availabilityScore = 80;
    if (hours >= 15) {
      availabilityScore = 100;
    } else if (hours >= 10) {
      availabilityScore = 90;
    } else if (hours >= 5) {
      availabilityScore = 75;
    }
  } else if (status === 'Busy') {
    availabilityScore = 35;
  }

  // 5. Relevant Project Experience (10%)
  const projectCount = (student.projects || []).length;
  const hackathonCount = student.hackathonExperience?.count || 0;
  const wins = student.hackathonExperience?.wins || 0;

  let experienceScore = 50; // generous baseline for beginners
  if (projectCount >= 3 || hackathonCount >= 3) {
    experienceScore = 95;
  } else if (projectCount >= 2 || hackathonCount >= 1) {
    experienceScore = 80;
  } else if (projectCount >= 1) {
    experienceScore = 70;
  }
  if (wins > 0) {
    experienceScore = Math.min(100, experienceScore + 10);
  }

  // Calculate Weighted Total Score
  const rawScore =
    (skillScore * 0.30) +
    (interestScore * 0.25) +
    (roleScore * 0.20) +
    (availabilityScore * 0.15) +
    (experienceScore * 0.10);

  const finalScore = Math.min(99, Math.max(25, Math.round(rawScore)));

  // Generate Truthful, Explainable Match Breakdown
  const explanations: string[] = [];

  if (matchedSkills.length > 0) {
    explanations.push(
      `Directly covers key required skills: ${matchedSkills.slice(0, 3).join(', ')}.`
    );
  }
  if (matchingRoleTitle) {
    explanations.push(
      `Your preferred role aligns with the open ${matchingRoleTitle} position.`
    );
  }
  if (interestMatches > 0) {
    explanations.push(
      `Shared domain interest in ${team.category || 'project focus'}.`
    );
  }
  if (complementarySkills.length > 0) {
    explanations.push(
      `Brings complementary expertise in ${complementarySkills.slice(0, 2).join(', ')} to expand team capabilities.`
    );
  }
  if (student.availability?.status === 'Looking for Team' && hours >= 10) {
    explanations.push(
      `Strong schedule availability (${hours} hrs/week committed to hackathon sprints).`
    );
  }
  if (isIncompleteProfile) {
    explanations.push('Complete your profile for a more precise match calculation.');
  }

  return {
    score: finalScore,
    skillScore,
    interestScore,
    roleScore,
    availabilityScore,
    experienceScore,
    matchedSkills,
    complementarySkills,
    missingSkills,
    explanations,
    isIncompleteProfile,
  };
}

/**
 * Calculates bilateral compatibility between two students
 */
export function calculateStudentToStudentMatch(
  studentA: StudentProfile,
  studentB: StudentProfile
): MatchScoreResult {
  const isIncompleteProfile = 
    !studentA.skills?.length || !studentB.skills?.length;

  const skillsA = getSafeSkillNames(studentA.skills);
  const skillsB = getSafeSkillNames(studentB.skills);

  // 1. Skill Complementarity (30%)
  // High score when skills are complementary rather than duplicate
  const sharedSkills = skillsA.filter(s => skillsB.includes(s));
  const distinctSkillsA = skillsA.filter(s => !skillsB.includes(s));
  const distinctSkillsB = skillsB.filter(s => !skillsA.includes(s));

  let skillScore = 60;
  if (distinctSkillsA.length > 0 && distinctSkillsB.length > 0) {
    // Both bring unique skills to the table
    skillScore = 85;
    if (sharedSkills.length > 0) {
      // Shared common ground + complementary specializations = ideal
      skillScore = 95;
    }
  } else if (sharedSkills.length === skillsA.length && skillsA.length === skillsB.length) {
    // Identical skills - good, but lacks complementary diversity
    skillScore = 70;
  }

  // 2. Shared Interests (25%)
  const interestsA = (studentA.interests || []).map(i => i.toLowerCase().trim());
  const interestsB = (studentB.interests || []).map(i => i.toLowerCase().trim());
  const sharedInterests = interestsA.filter(i => interestsB.includes(i));

  let interestScore = 40;
  if (sharedInterests.length >= 2) interestScore = 95;
  else if (sharedInterests.length === 1) interestScore = 80;

  // 3. Role Complementarity (20%)
  const rolesA = (studentA.preferredRoles || []).map(r => r.toLowerCase().trim());
  const rolesB = (studentB.preferredRoles || []).map(r => r.toLowerCase().trim());
  const differentRoles = rolesA.filter(r => !rolesB.includes(r));

  let roleScore = 60;
  if (differentRoles.length > 0) {
    // Complementary roles (e.g. Frontend + Backend, or Designer + Engineer)
    roleScore = 95;
  } else {
    roleScore = 65;
  }

  // 4. Availability Overlap (15%)
  const hoursA = studentA.availability?.hoursPerWeek || 10;
  const hoursB = studentB.availability?.hoursPerWeek || 10;
  const hoursDiff = Math.abs(hoursA - hoursB);

  let availabilityScore = 70;
  if (hoursDiff <= 5) {
    availabilityScore = 95;
  } else if (hoursDiff <= 10) {
    availabilityScore = 80;
  }

  // 5. Experience Complementarity (10%)
  const expA = (studentA.projects || []).length + (studentA.hackathonExperience?.count || 0);
  const expB = (studentB.projects || []).length + (studentB.hackathonExperience?.count || 0);
  let experienceScore = 75;
  if (expA > 0 && expB > 0) experienceScore = 90;

  // Weighted total
  const rawScore =
    (skillScore * 0.30) +
    (interestScore * 0.25) +
    (roleScore * 0.20) +
    (availabilityScore * 0.15) +
    (experienceScore * 0.10);

  const finalScore = Math.min(99, Math.max(30, Math.round(rawScore)));

  const explanations: string[] = [];
  if (differentRoles.length > 0 && rolesB.length > 0) {
    explanations.push(
      `Complementary roles: You focus on ${studentA.preferredRoles?.[0] || 'your specialty'} while they specialize in ${studentB.preferredRoles?.[0] || 'their domain'}.`
    );
  }
  if (sharedInterests.length > 0) {
    explanations.push(
      `Shared domain passions: ${sharedInterests.slice(0, 2).join(', ')}.`
    );
  }
  if (distinctSkillsB.length > 0) {
    explanations.push(
      `They bring skills you might need: ${distinctSkillsB.slice(0, 3).join(', ')}.`
    );
  }
  if (studentB.availability?.status === 'Looking for Team') {
    explanations.push('Actively seeking teammates with matching sprint availability.');
  }

  return {
    score: finalScore,
    skillScore,
    interestScore,
    roleScore,
    availabilityScore,
    experienceScore,
    matchedSkills: sharedSkills,
    complementarySkills: distinctSkillsB,
    missingSkills: [],
    explanations,
    isIncompleteProfile,
  };
}
