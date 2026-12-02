import { Link } from 'react-router-dom';
import { useEvents } from '../../context/EventContext.jsx';

import InfoCreator from './InfoCreator'
import ToggleCreateTemplate from './ToggleCreateTemplate';

function InfoToggleSeccion({ createdBy, showTemplateToggle, readOnly, register, errors, setValue, templateInfo, isRegisteredTemplate }) {
  
  const { isTemplate } = useEvents();

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-3">
      
      {showTemplateToggle && (
        <>
        {templateInfo?.hasTemplate ? (   
          
          <div className='bg-[#2f3d44] rounded-lg p-2 border border-[#4fa9e5] hover:border-[#9fd8ff]'>
            <Link to={templateInfo.routePath} state={{ fromTemplate: true }}>
              Ver Plantilla Generada {templateInfo.templateName}
            </Link>
          </div>
          
        ) : (
          !isRegisteredTemplate && <ToggleCreateTemplate readOnly={readOnly} register={register} errors={errors} setValue={setValue} />
        )}
        
        {isRegisteredTemplate && (
          <div className='rounded-lg pt-2 pb-2 pl-10 pr-10 border border-[#ffffff21] bg-[#2f3d44] hover:border-[#9fd8ff]'>
            Este evento es una plantilla
          </div>
        )}
        </>
      )}

      {createdBy && <InfoCreator createdBy={createdBy} /> }
      
    </div>
  );
}

export default InfoToggleSeccion;