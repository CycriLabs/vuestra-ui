import { PropertyType } from './property-type';
import { PropertyValueType } from './property-value';

/**
 * The editable shape of a property definition, as edited by the definition
 * form: every field is present, empty texts are '' and empty numbers null.
 * Options without a value are new.
 */
export interface PropertyDefinitionModel {
  name: string;
  description: string;
  type: PropertyType;
  required: boolean;
  placeholder: string;
  defaultValue: PropertyValueType;
  min: number | null;
  max: number | null;
  step: number | null;
  unit: string;
  maxLength: number | null;
  rows: number | null;
  options: { value: string | null; label: string }[];
}
