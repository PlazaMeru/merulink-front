import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEvents } from '../../context/EventContext';
import { useGlobalData } from '../../context/GlobalDataContext.jsx';
import { useAuth } from '../../context/AuthContext';

import { eventValidationSchema } from '../../utils/Validations/eventValidationSchema';
import { divideDateTime, getNextHour } from '../../utils/date-utils';
import { getDisabledClasses } from '../../utils/global-utils';  
import { getPathByCategory, EVENT_CAT } from '../../utils/eventConfig.js';
import { STATUS_EVENTS } from '../../utils/StaticData/event-utils';
import { prepareContactsForForm } from '../../utils/contact-utils.js';
import { prepareServiceStaffForForm } from '../../utils/service-staff-utils.js';

import HeadFormButtons from '../Shared/HeadFormButtons.jsx';
import FooterFormButtons from '../Shared/FooterFormButtons.jsx';
import SpanText from '../Shared/SpanText.jsx';
import TabButtonsManager from './tabs/TabButtonsManager.jsx';
import EventTemplates from './tabs/EventTemplates.jsx';
import EventFormContent from './EventFormContent.jsx';
import ClientContactForm from '../Client/ClientContactForm.jsx';
import RequiredMark from '../Shared/RequiredMark.jsx';
import ServiceStaffForm from './tabs/ServiceStaffForm.jsx';
import { Tags, ChevronDown } from 'lucide-react';

import '../../Calendar.css';

export default function EventForm({ mode = 'create' }) {

  const { user } = useAuth();

  const methods = useForm({
    resolver: yupResolver(eventValidationSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  // Desestructuración de methods
  const { 
    register, 
    handleSubmit, 
    reset, 
    watch, 
    setValue, 
    control, 
    formState: { errors, isSubmitting } 
  } = methods;
  
  const [createdBy, setCreatedBy] = useState('');
  const [activeTab, setActiveTab] = useState('formEvent');
  const [event, setEvent] = useState(null);
  const [templateInfo, setTemplateInfo] = useState([]);

  const {
    loading,
    eventData,
    createEvent, 
    updateEvent, 
    handleGoogleEvents, 
    isTemplate, 
    config,
    setIsTemplate, templateName, setTemplateName, setSelectedCategory, loadEventById, initialLoadCategory, setInitialLoadCategory 
  } = useEvents();

  const { globalLoading, loadEventCategories, categoryEvents, getLocations, locations  } = useGlobalData();
  
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const disabled = event?.extendedProps?.status === 'Finalizado' ? true : false;

  const createMode =  mode === 'create';
  const viewMode = mode === 'view';
  const editMode =  mode === 'edit';

  const selectedCategory = watch('category');
  const isRepeatEvent = watch('repeatEvent');

  const meruEventsFlag = selectedCategory === EVENT_CAT.M_BIRTHDAYS.key || selectedCategory === EVENT_CAT.W_NIGHTS.key || selectedCategory === EVENT_CAT.D_HEIGHTS.key; //'meru-events' 'wedding-nights' 'dinner-heights'
  const eventOneDayWithEndTime = selectedCategory === EVENT_CAT.D_HEIGHTS.key;
  const isGoogleCategory = selectedCategory === EVENT_CAT.G_CALENDAR.key;
  const disabledClasses = getDisabledClasses(viewMode, globalLoading);
  const hasParentEvent = Object.keys(event?.parentEvent ?? {}).length > 0 ? true : false;
  const isMeruBirthDay = selectedCategory === EVENT_CAT.M_BIRTHDAYS.key;
 
  useEffect(() => {
    if(categoryEvents.length === 0){
      loadEventCategories();
    }
  }, []); 

  useEffect(() => { 
    if (config.hasLocation && locations.length === 0) {
      getLocations();
    }
  }, [config?.hasLocation, event]);

  useEffect(() => {
    if (id) {
      const isCompoundId = isNaN(id); 

      if (isCompoundId) { // para ids que son calculados y vienen con id compuesto
        const data = eventData.find(e => e.id === id);
        setEvent(data);
      } else {
        const fetchEvent = async () => {
          const data = await loadEventById(id); 
          // console.log("eventData:", data);
          setEvent(data);
        };
        
          fetchEvent();
      }     
    }
  }, [id]);

  // Actualizar contexto cuando cambia el valor en form
  useEffect(() => {
    if (selectedCategory) { //typeof selectedCategory !== 'undefined'
      // console.log("selectedCategory", selectedCategory)
      if (!initialLoadCategory) setInitialLoadCategory(JSON.stringify([selectedCategory]));
      setSelectedCategory(selectedCategory);
    }

    if (selectedCategory === EVENT_CAT.B_MONDAYS.key) {
      setValue('category', '');
      return navigate('/eventos/lunes-bancarios/nuevo'); 
    }
    setValue('endDate', null, { shouldValidate: false });

  }, [selectedCategory]); 


  const updatedData = (data, event) => { 
    return  { ...data, id: event.id }; 
  }

  const eventReset = (event) => { 
    // console.log("EventData", event);
    
    const repeatEventRouteJson = hasParentEvent ? event?.parentEvent : event;
    const divideDateTimeStart = divideDateTime(event?.start);
    const divideDateTimeEnd = divideDateTime(event?.end);
    const divideDateTimeRepeatUntil = divideDateTime(repeatEventRouteJson?.repeatUntil);
    const isTemplateValue = event?.extendedProps?.isTemplate ?? false;
    const templateNameValue = event?.extendedProps?.templateName ?? '';

    setIsTemplate(isTemplateValue);
    setTemplateName(templateNameValue);

    const yearlyEventValue = config?.isYearly;
    const defaultRepitedEvent = yearlyEventValue ? true : repeatEventRouteJson?.repeatEvent ?? false;
    const defaultRepitedInterval = yearlyEventValue ? 'YEARLY' : repeatEventRouteJson?.repeatInterval ?? '';
    const status = config.hasStatus && createMode ? STATUS_EVENTS.tentative : event?.extendedProps?.status ?? '';

    return {
        eventName: event?.title ?? '',
        startDate: divideDateTimeStart?.date ?? null,
        startTime: divideDateTimeStart?.time ?? null,
        endDate: divideDateTimeEnd?.date ?? null,
        endTime: divideDateTimeEnd?.time ?? null,
        status: status,
        eventType: event?.extendedProps?.eventType ? event?.extendedProps?.eventType : null,
        locationId: event?.extendedProps?.location?.id ?? '',

        // Campos para repetición de eventos
        repeatEvent: defaultRepitedEvent,
        repeatInterval: defaultRepitedInterval,
        repeatUntil: divideDateTimeRepeatUntil.date ?? null,
        repeatAlways: repeatEventRouteJson?.repeatAlways ?? false,
        isRepeatActive: repeatEventRouteJson?.isRepeatActive ?? false,
        
        createAlert: event?.extendedProps?.createAlert ?? false,
        coloringDay: event?.extendedProps?.coloringDay ?? false,
        description: event?.extendedProps?.description ?? '',
        comments: event?.extendedProps?.comments ?? '',
        category: event?.extendedProps?.category?.key,
        isTemplate: isTemplateValue,
        templateName: templateNameValue,
        contacts: event?.contacts ? prepareContactsForForm(event.contacts) : [],
        serviceStaff: prepareServiceStaffForForm(event?.serviceStaff)
      }
  }

  useEffect(() => {

      if (event && (editMode || viewMode)) {

        // if (isGoogleCategory) setCreatedBy('Sistema');
        if (event?.extendedProps?.createdBy) setCreatedBy(event?.extendedProps?.createdBy);

        setTemplateInfo(event?.extendedProps?.templateInfo);
        reset( eventReset(event) );

      } else if (createMode) {
        setCreatedBy(user.name);
        reset( eventReset(null) );
      }

  }, [event, mode, reset, setTemplateName, setIsTemplate, locations, config]);

  useEffect(() => {
    const yearlyEventValue = config?.isYearly;
    if (yearlyEventValue && selectedCategory) {
      const defaultRepitedEvent = yearlyEventValue ? true : false;
      const defaultRepitedInterval = yearlyEventValue ? 'YEARLY' : '';

      setValue('repeatEvent', defaultRepitedEvent, { shouldValidate: true });
      setValue('repeatInterval', defaultRepitedInterval, { shouldValidate: true });
    } else {
      setValue('repeatEvent', false, { shouldValidate: true });
      setValue('repeatInterval', '', { shouldValidate: true });
    }
    
  }, [selectedCategory, config]);

  const onSubmit = async (data) => {
    console.log("OnSubmit", data);
    let success = false;
    data = { ...data, createdBy, isTemplate, templateName, hasParentEvent, parentEventId: event?.parentEvent?.id };

    if (isGoogleCategory) { 
      success = await  handleGoogleEvents(updatedData(data, event));
    } else if (editMode && event) {
      success = await updateEvent(updatedData(data, event));
    } else {
      success = await createEvent(data);
    }

    if (success) {
      const targetPath = getPathByCategory(selectedCategory);
      navigate(`/eventos/${targetPath}`, { 
        // state: { justChanged: true }
      });
    }
  };

  const onError = (formErrors) => {
    console.warn('Form validation errors:', formErrors);
    if (!formErrors) return;
  };

  const renderCategoryEvents = () => {
    const excludedKeys = [EVENT_CAT.M_BIRTHDAYS.key, EVENT_CAT.G_CALENDAR.key];
    return categoryEvents
            .filter(typeEvent => !excludedKeys.includes(typeEvent.key))
            .map(typeEvent => (
              <option key={`category-${typeEvent.id}`} className='bg-[#3c4042]' value={typeEvent.key}>{typeEvent.label}</option>
          ));
  }

  const guestNextDate = (e) => {
    const dateString = e.target.value;
    if (!dateString ) return;
    
    const date = new Date(dateString);
    
    if (selectedCategory === EVENT_CAT.W_NIGHTS.key) {
      date.setDate(date.getDate() + 1);
    }
    const nextDateFormatted = date.toISOString().split('T')[0];
    
    setValue('endDate', nextDateFormatted, { 
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const handleNextTime = (e) => {
    if (selectedCategory === EVENT_CAT.D_HEIGHTS.key || EVENT_CAT.M_EVENTS.key) {
      const nextHour = getNextHour(e.target.value);
      setValue('endTime', nextHour, { shouldValidate: true });
    }
  }

  const applyTemplate = (templateData) => {
    // console.log("templateData", templateData);
    const data = { 
                  ...templateData?.event, 
                  extendedProps: { 
                    ...templateData?.event?.extendedProps, 
                    isTemplate: false,
                    templateName: ''
                  } 
                }

    reset(eventReset(data));
    
    // Volver a pestaña del formulario
    setActiveTab('formEvent');
  };

  const getActivetab = (activeTab) => {
    switch (activeTab) {
      case 'eventTemplates':
        return ( 
          <EventTemplates 
            disabled={viewMode} 
            dynamicClasses={disabledClasses} 
            applyTemplate={applyTemplate} 
            selectedCategory={selectedCategory} 
            setActiveTab={setActiveTab}  
          />
        );

      case 'eventContact':
        return ( 
          <ClientContactForm 
            // este componente USA useFormContext
            viewMode={viewMode}
            dynamicClasses={disabledClasses}
          />
        );
      
      case 'serviceStaff':
        return ( 
          <ServiceStaffForm 
            // este componente USA useFormContext
            viewMode={viewMode}
            dynamicClasses={disabledClasses}
          />
        );
      
    }  
  };

  return (
    <FormProvider {...methods}>
    <div className="w-full max-w-[1700px] mx-auto overflow-x-auto p-5 rounded-lg">
      {loading ? (
        <div className='flex justify-center items-center mt-20'>
          <SpanText text="Cargando Datos Evento..." dynamicClasses="justify-center" />
        </div>
      ) : (
        <>
        {(viewMode && !isMeruBirthDay) && <HeadFormButtons url={`/eventos/editar/${event?.id}`} data={[]} disabled={disabled} hideEdit={Boolean(location.state?.fromTemplate)} /> }
        
        <div className="table-container rounded-lg shadow-md p-6 w-full overflow-auto">
          <form onSubmit={handleSubmit(onSubmit, onError)}> 
            <div className="titles-table ml-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 rounded-xl bg-[#2f3d44]/50 border border-[#ffffff14] shadow-inner sm:ml-auto sm:w-fit">
                {/* Icono + título */}
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#00A4BC]/25 to-[#00A4BC]/5 border border-[#00A4BC]/30 shrink-0">
                    <Tags className="w-5 h-5 text-[#9fd8ff]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white leading-tight">
                      Tipo de Evento <RequiredMark simbol="*" />
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{createMode && 'Selecciona la categoría del evento'}</p>
                  </div>
                </div>

                {/* Selector */}
                <div className="w-full sm:w-72 sm:ml-auto">
                  {viewMode || editMode ? (
                    <div className={`text-base w-full px-2 py-2 rounded-xl text-center font-medium border transition-all shadow-sm
                                     ${event?.extendedProps?.category?.color ?? 'bg-[#3c4042] text-gray-200 border-[#ffffff21]'}`}
                    >
                      {event?.extendedProps?.category?.label || 'Sin tipo'}
                    </div>
                  ) : (
                    <div className="relative">
                      <select
                        {...register('category')} //, { onChange: handleEventChange }
                        disabled={globalLoading}
                        className={`appearance-none w-full text-base px-4 py-2.5 pr-10 rounded-xl bg-[#252729] text-gray-200 border border-[#ffffff21]
                                    focus:outline-none focus:border-[#00A4BC] focus:ring-2 focus:ring-[#00A4BC]/20 transition-all
                                    disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${disabledClasses}`}
                      >
                        <option className="bg-[#3c4042]" value="">{globalLoading ? 'Cargando...' : 'Seleccionar...'}</option>
                        {renderCategoryEvents()}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {selectedCategory && (
              <div className='div-border'>

                <TabButtonsManager 
                  activeTab={activeTab} 
                  setActiveTab={setActiveTab} 
                  event={event}
                  mode={mode}
                  errors={errors}
                  hasEventContact={config?.hasEventContact}
                />

                <div className="mt-6">     
                  {activeTab === 'formEvent' && (
                    <EventFormContent
                      register={register}
                      control={control}
                      errors={errors}
                      isTemplate={event?.extendedProps?.isTemplate}
                      viewMode={viewMode}
                      editMode={editMode}
                      config={config}
                      meruEventsFlag={meruEventsFlag}
                      eventOneDayWithEndTime={eventOneDayWithEndTime}
                      isRepeatEvent={isRepeatEvent}
                      isGoogleCategory={isGoogleCategory}
                      createdBy={createdBy}
                      guestNextDate={guestNextDate}
                      handleNextTime={handleNextTime}
                      setValue={setValue}
                      disabledClasses={disabledClasses}
                      globalLoading={globalLoading}
                      locations={locations}
                      templateInfo={templateInfo}
                      watch={watch}
                      setActiveTab={setActiveTab}
                      parentEventId={event?.parentEventId}
                      isMeruBirthDay={isMeruBirthDay}
                    />
                  )}

                  {getActivetab(activeTab)}

                </div>
                
              </div>
            )}

            <FooterFormButtons isSubmitting={isSubmitting} mode={mode} navigate={navigate} permissions={["create-events", "edit-events"]} /> 
            
          </form>
        </div>
        </>
      )}
      
    </div>
    </FormProvider>
  );
}