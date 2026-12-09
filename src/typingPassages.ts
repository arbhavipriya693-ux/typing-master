export interface PassageOption {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  text: string;
}

export const TYPING_PASSAGES: PassageOption[] = [
  {
    id: 'passage-1',
    title: 'The Art of Touch Typing',
    difficulty: 'Beginner',
    text: 'Touch typing is the skill of typing without looking at the keyboard. By learning which finger presses each key, your fingers remember where each letter is placed. As your muscle memory grows, typing becomes as natural as speaking your thoughts out loud.',
  },
  {
    id: 'passage-2',
    title: 'Practice Makes Progress',
    difficulty: 'Beginner',
    text: 'When learning to type, accuracy is always more important than speed. If you focus on striking the right key with the right finger, your speed will naturally increase over time. Take your time, breathe calmly, and keep your hands relaxed on the home row.',
  },
  {
    id: 'passage-3',
    title: 'The Home Row Foundation',
    difficulty: 'Intermediate',
    text: 'Every master typist begins at the home row. Keys A, S, D, and F anchor your left hand, while J, K, L, and semicolon anchor your right hand. Small tactile ridges on the F and J keys help you locate your resting position without glancing down at your fingers.',
  },
  {
    id: 'passage-4',
    title: 'Digital Communication',
    difficulty: 'Intermediate',
    text: 'Typing has become one of the most essential daily skills in modern life. Whether writing an essay for school, coding software, or sending messages to friends, fluent touch typing frees your mind to focus on your ideas instead of hunting for keys.',
  },
  {
    id: 'passage-5',
    title: 'The Story of the Keyboard',
    difficulty: 'Advanced',
    text: 'The standard QWERTY keyboard was created in the nineteenth century for mechanical typewriters. Although keys were originally placed to prevent mechanical jams, touch typists turned the layout into an instrument of lightning-fast communication worldwide.',
  },
];
