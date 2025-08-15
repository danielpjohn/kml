import MultiSkillNav from '../mutliSkillNavbar/MultiSkillNav';
import Overview from './Overview/overview';
import { SkillFilterProvider } from './Overview/SkillFilterContext';
import SchedulingList from './SchedulingList/schedulinglist';


const Scheduling = () => {
  return (
    <div>
      <SkillFilterProvider>
        <MultiSkillNav />
        <Overview />
        <SchedulingList />
      </SkillFilterProvider>
    </div>
  );
};

export default Scheduling;