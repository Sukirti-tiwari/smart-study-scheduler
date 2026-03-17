export class Scheduler {
  constructor() {
    this.baseBlockMinutes = 30;
    this.difficultyWeight = 15; // Each difficulty level adds 15 mins
  }

  calculatePriority(task) {
    const today = new Date();
    const deadline = new Date(task.deadline);
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Closer deadlines have higher urgency (0 to 1 scale)
    // If deadline is today or past, urgency is 1
    const urgency = diffDays <= 1 ? 1 : Math.max(0, 1 - (diffDays / 14)); 
    
    // difficulty is 1-5, normalize to 0-1
    const difficultyScore = (task.difficulty - 1) / 4;
    
    // Final score: 60% urgency, 40% difficulty
    return (urgency * 0.6) + (difficultyScore * 0.4);
  }

  generateSchedule(tasks) {
    if (!tasks || tasks.length === 0) return [];

    // Score and sort tasks
    const scoredTasks = tasks.map(task => ({
      ...task,
      priorityScore: this.calculatePriority(task),
      duration: this.baseBlockMinutes + (task.difficulty * this.difficultyWeight)
    })).sort((a, b) => b.priorityScore - a.priorityScore);

    // Group into time slots starting from 9:00 AM
    let currentTime = new Date();
    currentTime.setHours(9, 0, 0, 0);

    return scoredTasks.map(task => {
      const startTime = new Date(currentTime);
      currentTime.setMinutes(currentTime.getMinutes() + task.duration);
      const endTime = new Date(currentTime);
      
      // Add a 5 min break after each session
      currentTime.setMinutes(currentTime.getMinutes() + 5);

      return {
        ...task,
        startTime: startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        endTime: endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
    });
  }
}
