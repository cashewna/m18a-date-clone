import React, { Fragment, useState } from 'react';
import { planApi } from '../api/planApi';
import Button from '@atlaskit/button/new';
import ButtonGroup from '@atlaskit/button/button-group';
import Form, {
  ErrorMessage,
  Field,
  FormFooter,
  FormHeader,
  FormSection,
  MessageWrapper,
  RequiredAsterisk,
} from '@atlaskit/form';
import TextField from '@atlaskit/textfield';
import TextArea from '@atlaskit/textarea';
import { DatePicker } from '@atlaskit/datetime-picker';
import { Checkbox } from '@atlaskit/checkbox';
import { Fieldset, CheckboxField } from '@atlaskit/form';

const DAYS_OF_WEEK = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
];


function PlanConfigurationView({ plan, onPlanSaved, onPlanDeleted, onBack }) {
  
  const isEditing = !!plan; // condition for if editing, or creating new plan
  const initialValues = {
    name: plan?.name || '',
    description: plan?.description || '',
    startDate: plan?.timeRange?.startDate || '',
    endDate: plan?.timeRange?.endDate || '',
    workingDays: plan?.planConfig?.workingDays || [1, 2, 3, 4, 5],
    hoursPerDay: plan?.planConfig?.hoursPerDay || 8,
    nonWorkingDates: plan?.planConfig?.nonWorkingDates || [],
  };
  
  const [currentStartDate, setCurrentStartDate] = useState(initialValues.startDate); // store start date for validation of endDate
  
  // update / create plan depending if editing
  const handleSubmit = async (data) => {
    try {
      if (isEditing) {
        const updated = await planApi.updatePlan(plan.id, {
          name: data.name,
          description: data.description,
          timeRange: { startDate: data.startDate, endDate: data.endDate },
          planConfig: {
            workingDays: data.workingDays,
            hoursPerDay: Number(data.hoursPerDay),
            nonWorkingDates: data.nonWorkingDates,
          },
        });
        onPlanSaved(updated);
      } else {
        const created = await planApi.createPlan({
          name: data.name,
          description: data.description,
          timeRange: { startDate: data.startDate, endDate: data.endDate },
          planConfig: {
            workingDays: data.workingDays,
            hoursPerDay: Number(data.hoursPerDay),
            nonWorkingDates: data.nonWorkingDates,
          },
        });
        onPlanSaved(created);
      }
    } catch (err) {
      return { form: err.message || 'Failed to save plan' };
    }
  };


  return (
    <Form initialValues={initialValues} onSubmit={handleSubmit}>
      {({ formProps, submitting, errors, setFieldValue }) => (
        <form {...formProps} name="plan-config">
          
          {/* Header */}
          <FormHeader title={isEditing ? 'Edit Plan' : 'Create New Plan'}>
            <p aria-hidden="true">
              Required fields are marked with an asterisk <RequiredAsterisk />
            </p>
          </FormHeader>

          {/* Fields */}
          <FormSection>
            <Field name="name" label="Plan Name" isRequired defaultValue={initialValues.name} validate={(value) => (!value ? 'Plan name is required.' : undefined)}>
              {({ fieldProps, error }) => (
                <Fragment>
                  <TextField autoComplete="off" {...fieldProps} />
                  <MessageWrapper>{error && <ErrorMessage>{error}</ErrorMessage>}</MessageWrapper>
                </Fragment>
              )}
            </Field>
            <Field name="description" label="Description" defaultValue={initialValues.description}>
              {({ fieldProps }) => (
                <TextArea {...fieldProps} placeholder="Optional description" minimumRows={2} />
              )}
            </Field>
            <Field 
              name="startDate"
              label="Start Date"
              isRequired
              defaultValue={initialValues.startDate}
              validate={(value) => (!value ? 'Start date is required.' : undefined)}
            >
              {({ fieldProps, error }) => (
                <Fragment>
                  <DatePicker 
                    {...fieldProps}
                    dateFormat="DD-MM-YYYY"
                    locale={'en-GB'}
                    placeholder="Select Date"
                    shouldShowCalendarButton
                    onChange={(date) => {
                      // update field value, set startDate state, reset endDate to force validation
                      fieldProps.onChange(date);
                      setCurrentStartDate(date);
                      setFieldValue('endDate', '');
                    }}
                  />
                  <MessageWrapper>{error && <ErrorMessage>{error}</ErrorMessage>}</MessageWrapper>
                </Fragment>
              )}
            </Field>
            <Field 
              name="endDate" 
              label="End Date" 
              isRequired 
              defaultValue={initialValues.endDate} 
              validate={(value) => {
                // end date is required an must be after startDate
                if (!value) return 'End date is required.';
                if (currentStartDate && value <= currentStartDate) return 'End date must be after Start date';
                return undefined;
              }}
            >
              {({ fieldProps, error }) => (
                <Fragment>
                  <DatePicker {...fieldProps} dateFormat="DD-MM-YYYY" locale={'en-GB'} placeholder="Select Date" shouldShowCalendarButton/>
                  <MessageWrapper>{error && <ErrorMessage>{error}</ErrorMessage>}</MessageWrapper>
                </Fragment>
              )}
            </Field>
            <Field name="workingDays" defaultValue={initialValues.workingDays} validate={(value) => (!value || !value.length ? 'At least one working day must be selected.' : undefined)}>
              {({ fieldProps, error }) => (
                <Fragment>
                  <Fieldset legend="Working Days">
                    {DAYS_OF_WEEK.map((day) => (
                      <CheckboxField
                        key={day.value}
                        name="workingDays"
                        value={day.value}
                        isChecked={fieldProps.value.includes(day.value)}
                      >
                        {({ fieldProps: cbProps }) => (
                          <Checkbox
                            {...cbProps}
                            label={day.label}
                            checked={fieldProps.value.includes(day.value)}
                            onChange={() => {
                              const newDays = fieldProps.value.includes(day.value)
                                ? fieldProps.value.filter((d) => d !== day.value)
                                : [...fieldProps.value, day.value].sort();
                              setFieldValue('workingDays', newDays);
                            }}
                          />
                        )}
                      </CheckboxField>
                    ))}
                  </Fieldset>
                  <MessageWrapper>{error && <ErrorMessage>{error}</ErrorMessage>}</MessageWrapper>
                </Fragment>
              )}
            </Field>
            <Field name="nonWorkingDates" label="Non-Working Dates" defaultValue={initialValues.nonWorkingDates}>
              {({ fieldProps }) => (
                <Fragment>
                  <DatePicker
                    value={''}
                    onChange={(date) => {
                      if (date && !fieldProps.value.includes(date)) {
                        setFieldValue('nonWorkingDates', [...fieldProps.value, date]);
                      }
                    }}
                    placeholder="Select Dates"
                    dateFormat="DD-MM-YYYY"
                    shouldShowCalendarButton
                  />
                  {fieldProps.value.length > 0 && (
                    <ul style={{ marginTop: 8 }}>
                      {fieldProps.value.map((date) => (
                        <li key={date} style={{ display: 'flex', alignItems: 'center' }}>
                          <span>{new Date(date).toLocaleDateString('en-GB').replace(/\//g, '-')}</span> {/* dd-mm-yyyy */}
                          <Button
                            appearance="subtle"
                            spacing="none"
                            style={{ marginLeft: 8 }}
                            onClick={() => setFieldValue('nonWorkingDates', fieldProps.value.filter((d) => d !== date))}
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Fragment>
              )}
            </Field>
            <Field name="hoursPerDay" label="Working Hours per Day" isRequired defaultValue={initialValues.hoursPerDay} validate={(value) => (!value || isNaN(Number(value)) || Number(value) <= 0 ? 'Hours per day must be a positive number.' : undefined)}>
              {({ fieldProps, error }) => (
                <Fragment>
                  <TextField type="number" {...fieldProps} />
                  <MessageWrapper>{error && <ErrorMessage>{error}</ErrorMessage>}</MessageWrapper>
                </Fragment>
              )}
            </Field>
          </FormSection>
          {errors && errors.form && <ErrorMessage>{errors.form}</ErrorMessage>}
          <FormFooter align="start">
            <ButtonGroup label="Form submit options">
              <Button type="submit" appearance="primary" isLoading={submitting}>
                {isEditing ? 'Update' : 'Create'}
              </Button>
              <Button appearance="subtle" onClick={onBack}>
                Cancel
              </Button>
              {isEditing && (
                <Button
                  appearance="danger"
                  onClick={async () => {
                    if (window.confirm('Are you sure you want to delete this plan?')) {
                      try {
                        await planApi.deletePlan(plan.id);
                        onPlanDeleted();
                      } catch (err) {
                        // Optionally show error
                      }
                    }
                  }}
                >
                  Delete Plan
                </Button>
              )}
            </ButtonGroup>
          </FormFooter>
        </form>
      )}
    </Form>
  );
}

export default PlanConfigurationView;
