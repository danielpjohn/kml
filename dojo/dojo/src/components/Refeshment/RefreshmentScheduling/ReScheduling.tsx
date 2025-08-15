
import MultiSkillNav from '../mutliSkillNavbar/MultiSkillNav';
import Overview from './Overview/overview';
import { SkillFilterProvider } from './Overview/SkillFilterContext';
import ReSchedulingList from './ReSchedulingList/Reschedulinglist';


const ReScheduling = () => {
  return (
    <div>
      <SkillFilterProvider>
        <MultiSkillNav />
        <Overview />
        <ReSchedulingList />
      </SkillFilterProvider>
    </div>
  );
};

export default ReScheduling;