import type { NamedNode } from "@rdfjs/types";
import { TermMap } from "@rdfx/collection";
import type { Logger } from "@rdfx/logger";
import { rdf, rdfs, xsd } from "@tpluscode/rdf-ns-builders";

import { Maybe } from "purify-ts";
import { invariant } from "ts-invariant";
import { Memoize } from "typescript-memoize";
import { snippets_AbstractSyncObjectSet } from "./_snippets/snippets_AbstractSyncObjectSet.js";
import { snippets_Array_equals } from "./_snippets/snippets_Array_equals.js";
import { snippets_Array_filter } from "./_snippets/snippets_Array_filter.js";
import { snippets_Array_fromJson } from "./_snippets/snippets_Array_fromJson.js";
import { snippets_Array_hash } from "./_snippets/snippets_Array_hash.js";
import { snippets_Array_intersection } from "./_snippets/snippets_Array_intersection.js";
import { snippets_Array_is } from "./_snippets/snippets_Array_is.js";
import { snippets_Array_toJson } from "./_snippets/snippets_Array_toJson.js";
import { snippets_Array_validate } from "./_snippets/snippets_Array_validate.js";
import { snippets_BigDecimal_filter } from "./_snippets/snippets_BigDecimal_filter.js";
import { snippets_BigDecimal_fromJs } from "./_snippets/snippets_BigDecimal_fromJs.js";
import { snippets_BigDecimal_fromJsonObject } from "./_snippets/snippets_BigDecimal_fromJsonObject.js";
import { snippets_BigDecimal_fromJsonString } from "./_snippets/snippets_BigDecimal_fromJsonString.js";
import { snippets_BigDecimal_fromRdfResourceValues } from "./_snippets/snippets_BigDecimal_fromRdfResourceValues.js";
import { snippets_BigDecimal_hash } from "./_snippets/snippets_BigDecimal_hash.js";
import { snippets_BigDecimal_is } from "./_snippets/snippets_BigDecimal_is.js";
import { snippets_BigDecimal_jsonSchema } from "./_snippets/snippets_BigDecimal_jsonSchema.js";
import { snippets_BigDecimal_sparqlWherePatterns } from "./_snippets/snippets_BigDecimal_sparqlWherePatterns.js";
import { snippets_BigDecimal_toJsonObject } from "./_snippets/snippets_BigDecimal_toJsonObject.js";
import { snippets_BigDecimal_toJsonString } from "./_snippets/snippets_BigDecimal_toJsonString.js";
import { snippets_BigInt_fromJs } from "./_snippets/snippets_BigInt_fromJs.js";
import { snippets_BigInt_fromJsonObject } from "./_snippets/snippets_BigInt_fromJsonObject.js";
import { snippets_BigInt_fromJsonString } from "./_snippets/snippets_BigInt_fromJsonString.js";
import { snippets_BigInt_fromRdfResourceValues } from "./_snippets/snippets_BigInt_fromRdfResourceValues.js";
import { snippets_BigInt_is } from "./_snippets/snippets_BigInt_is.js";
import { snippets_BigInt_jsonSchema } from "./_snippets/snippets_BigInt_jsonSchema.js";
import { snippets_BigInt_toJsonObject } from "./_snippets/snippets_BigInt_toJsonObject.js";
import { snippets_BigInt_toJsonString } from "./_snippets/snippets_BigInt_toJsonString.js";
import { snippets_BlankNode_Filter } from "./_snippets/snippets_BlankNode_Filter.js";
import { snippets_BlankNode_Schema } from "./_snippets/snippets_BlankNode_Schema.js";
import { snippets_BlankNode_Thunk_fromJs } from "./_snippets/snippets_BlankNode_Thunk_fromJs.js";
import { snippets_BlankNode_filter_ } from "./_snippets/snippets_BlankNode_filter_.js";
import { snippets_BlankNode_fromJs } from "./_snippets/snippets_BlankNode_fromJs.js";
import { snippets_BlankNode_fromJsonObject } from "./_snippets/snippets_BlankNode_fromJsonObject.js";
import { snippets_BlankNode_fromJsonString } from "./_snippets/snippets_BlankNode_fromJsonString.js";
import { snippets_BlankNode_fromRdfResourceValues } from "./_snippets/snippets_BlankNode_fromRdfResourceValues.js";
import { snippets_BlankNode_is } from "./_snippets/snippets_BlankNode_is.js";
import { snippets_BlankNode_parse } from "./_snippets/snippets_BlankNode_parse.js";
import { snippets_BlankNode_sparqlWherePatterns } from "./_snippets/snippets_BlankNode_sparqlWherePatterns.js";
import { snippets_BlankNode_toJsonObject } from "./_snippets/snippets_BlankNode_toJsonObject.js";
import { snippets_BlankNode_toJsonString } from "./_snippets/snippets_BlankNode_toJsonString.js";
import { snippets_Boolean_Filter } from "./_snippets/snippets_Boolean_Filter.js";
import { snippets_Boolean_Schema } from "./_snippets/snippets_Boolean_Schema.js";
import { snippets_Boolean_filter_ } from "./_snippets/snippets_Boolean_filter_.js";
import { snippets_Boolean_fromJsonBoolean } from "./_snippets/snippets_Boolean_fromJsonBoolean.js";
import { snippets_Boolean_fromJsonObject } from "./_snippets/snippets_Boolean_fromJsonObject.js";
import { snippets_Boolean_fromRdfResourceValues } from "./_snippets/snippets_Boolean_fromRdfResourceValues.js";
import { snippets_Boolean_hash } from "./_snippets/snippets_Boolean_hash.js";
import { snippets_Boolean_is } from "./_snippets/snippets_Boolean_is.js";
import { snippets_Boolean_sparqlWherePatterns } from "./_snippets/snippets_Boolean_sparqlWherePatterns.js";
import { snippets_Collection_Filter } from "./_snippets/snippets_Collection_Filter.js";
import { snippets_Collection_Schema } from "./_snippets/snippets_Collection_Schema.js";
import { snippets_ConstNamedNode } from "./_snippets/snippets_ConstNamedNode.js";
import { snippets_ConstNamedNode_Thunk_fromJs } from "./_snippets/snippets_ConstNamedNode_Thunk_fromJs.js";
import { snippets_ConstNamedNode_fromJs } from "./_snippets/snippets_ConstNamedNode_fromJs.js";
import { snippets_ConstNamedNode_fromJsonObject } from "./_snippets/snippets_ConstNamedNode_fromJsonObject.js";
import { snippets_ConstNamedNode_fromJsonString } from "./_snippets/snippets_ConstNamedNode_fromJsonString.js";
import { snippets_DateTime_fromJsonObject } from "./_snippets/snippets_DateTime_fromJsonObject.js";
import { snippets_DateTime_fromRdfResourceValues } from "./_snippets/snippets_DateTime_fromRdfResourceValues.js";
import { snippets_DateTime_hash } from "./_snippets/snippets_DateTime_hash.js";
import { snippets_DateTime_jsonSchema } from "./_snippets/snippets_DateTime_jsonSchema.js";
import { snippets_DateTime_toJsonString } from "./_snippets/snippets_DateTime_toJsonString.js";
import { snippets_Date_Filter } from "./_snippets/snippets_Date_Filter.js";
import { snippets_Date_Schema } from "./_snippets/snippets_Date_Schema.js";
import { snippets_Date_equals } from "./_snippets/snippets_Date_equals.js";
import { snippets_Date_filter_ } from "./_snippets/snippets_Date_filter_.js";
import { snippets_Date_fromJsonObject } from "./_snippets/snippets_Date_fromJsonObject.js";
import { snippets_Date_fromJsonString } from "./_snippets/snippets_Date_fromJsonString.js";
import { snippets_Date_fromRdfResourceValues } from "./_snippets/snippets_Date_fromRdfResourceValues.js";
import { snippets_Date_hash } from "./_snippets/snippets_Date_hash.js";
import { snippets_Date_is } from "./_snippets/snippets_Date_is.js";
import { snippets_Date_jsonSchema } from "./_snippets/snippets_Date_jsonSchema.js";
import { snippets_Date_sparqlWherePatterns } from "./_snippets/snippets_Date_sparqlWherePatterns.js";
import { snippets_Date_toIsoDateString } from "./_snippets/snippets_Date_toIsoDateString.js";
import { snippets_Date_toJsonObject } from "./_snippets/snippets_Date_toJsonObject.js";
import { snippets_Date_toJsonString } from "./_snippets/snippets_Date_toJsonString.js";
import { snippets_DefaultValue_Schema } from "./_snippets/snippets_DefaultValue_Schema.js";
import { snippets_DefaultValue_fromJs } from "./_snippets/snippets_DefaultValue_fromJs.js";
import { snippets_DefaultValue_fromJsonObject } from "./_snippets/snippets_DefaultValue_fromJsonObject.js";
import { snippets_DefaultValue_fromJsonValue } from "./_snippets/snippets_DefaultValue_fromJsonValue.js";
import { snippets_DefaultValue_fromRdfResourceValues } from "./_snippets/snippets_DefaultValue_fromRdfResourceValues.js";
import { snippets_DefaultValue_sparqlWherePatterns } from "./_snippets/snippets_DefaultValue_sparqlWherePatterns.js";
import { snippets_EqualsFunction } from "./_snippets/snippets_EqualsFunction.js";
import { snippets_EqualsResult } from "./_snippets/snippets_EqualsResult.js";
import { snippets_FilterFunction } from "./_snippets/snippets_FilterFunction.js";
import { snippets_Float_fromJsonNumber } from "./_snippets/snippets_Float_fromJsonNumber.js";
import { snippets_Float_fromJsonObject } from "./_snippets/snippets_Float_fromJsonObject.js";
import { snippets_Float_fromRdfResourceValues } from "./_snippets/snippets_Float_fromRdfResourceValues.js";
import { snippets_Float_is } from "./_snippets/snippets_Float_is.js";
import { snippets_FocusSparqlConstructTriplesFunction } from "./_snippets/snippets_FocusSparqlConstructTriplesFunction.js";
import { snippets_FocusSparqlWherePatternsFunction } from "./_snippets/snippets_FocusSparqlWherePatternsFunction.js";
import { snippets_FromJsFunction } from "./_snippets/snippets_FromJsFunction.js";
import { snippets_FromJsonFunction } from "./_snippets/snippets_FromJsonFunction.js";
import { snippets_FromRdfResourceFunction } from "./_snippets/snippets_FromRdfResourceFunction.js";
import { snippets_FromRdfResourceValuesFunction } from "./_snippets/snippets_FromRdfResourceValuesFunction.js";
import { snippets_HashFunction } from "./_snippets/snippets_HashFunction.js";
import { snippets_Hasher } from "./_snippets/snippets_Hasher.js";
import { snippets_Identifier } from "./_snippets/snippets_Identifier.js";
import { snippets_IdentifierSet } from "./_snippets/snippets_IdentifierSet.js";
import { snippets_Identifier_Filter } from "./_snippets/snippets_Identifier_Filter.js";
import { snippets_Identifier_JsonObject } from "./_snippets/snippets_Identifier_JsonObject.js";
import { snippets_Identifier_Schema } from "./_snippets/snippets_Identifier_Schema.js";
import { snippets_Identifier_Thunk_fromJs } from "./_snippets/snippets_Identifier_Thunk_fromJs.js";
import { snippets_Identifier_filter_ } from "./_snippets/snippets_Identifier_filter_.js";
import { snippets_Identifier_fromJs } from "./_snippets/snippets_Identifier_fromJs.js";
import { snippets_Identifier_fromJsonObject } from "./_snippets/snippets_Identifier_fromJsonObject.js";
import { snippets_Identifier_fromJsonString } from "./_snippets/snippets_Identifier_fromJsonString.js";
import { snippets_Identifier_fromRdfResourceValues } from "./_snippets/snippets_Identifier_fromRdfResourceValues.js";
import { snippets_Identifier_is } from "./_snippets/snippets_Identifier_is.js";
import { snippets_Identifier_parse } from "./_snippets/snippets_Identifier_parse.js";
import { snippets_Identifier_sparqlWherePatterns } from "./_snippets/snippets_Identifier_sparqlWherePatterns.js";
import { snippets_Identifier_toJsonObject } from "./_snippets/snippets_Identifier_toJsonObject.js";
import { snippets_Identifier_toJsonString } from "./_snippets/snippets_Identifier_toJsonString.js";
import { snippets_Int_fromJsonNumber } from "./_snippets/snippets_Int_fromJsonNumber.js";
import { snippets_Int_fromJsonObject } from "./_snippets/snippets_Int_fromJsonObject.js";
import { snippets_Int_fromRdfResourceValues } from "./_snippets/snippets_Int_fromRdfResourceValues.js";
import { snippets_Int_is } from "./_snippets/snippets_Int_is.js";
import { snippets_LangString_JsonObject } from "./_snippets/snippets_LangString_JsonObject.js";
import { snippets_LangString_Schema } from "./_snippets/snippets_LangString_Schema.js";
import { snippets_LangString_fromJs } from "./_snippets/snippets_LangString_fromJs.js";
import { snippets_LangString_fromJsonObject } from "./_snippets/snippets_LangString_fromJsonObject.js";
import { snippets_LangString_fromRdfResourceValues } from "./_snippets/snippets_LangString_fromRdfResourceValues.js";
import { snippets_LangString_is } from "./_snippets/snippets_LangString_is.js";
import { snippets_LangString_sparqlWherePatterns } from "./_snippets/snippets_LangString_sparqlWherePatterns.js";
import { snippets_LangString_toJsonObject } from "./_snippets/snippets_LangString_toJsonObject.js";
import { snippets_Lazy } from "./_snippets/snippets_Lazy.js";
import { snippets_LazyOption } from "./_snippets/snippets_LazyOption.js";
import { snippets_LazyOption_fromJs } from "./_snippets/snippets_LazyOption_fromJs.js";
import { snippets_LazySchema } from "./_snippets/snippets_LazySchema.js";
import { snippets_LazySet } from "./_snippets/snippets_LazySet.js";
import { snippets_LazySet_fromJs } from "./_snippets/snippets_LazySet_fromJs.js";
import { snippets_Lazy_fromJs } from "./_snippets/snippets_Lazy_fromJs.js";
import { snippets_List_fromJs } from "./_snippets/snippets_List_fromJs.js";
import { snippets_List_fromJsonObject } from "./_snippets/snippets_List_fromJsonObject.js";
import { snippets_List_fromRdfResourceValues } from "./_snippets/snippets_List_fromRdfResourceValues.js";
import { snippets_List_sparqlConstructTriples } from "./_snippets/snippets_List_sparqlConstructTriples.js";
import { snippets_List_sparqlWherePatterns } from "./_snippets/snippets_List_sparqlWherePatterns.js";
import { snippets_List_toJsonObject } from "./_snippets/snippets_List_toJsonObject.js";
import { snippets_Literal_Filter } from "./_snippets/snippets_Literal_Filter.js";
import { snippets_Literal_JsonObject } from "./_snippets/snippets_Literal_JsonObject.js";
import { snippets_Literal_JsonValue } from "./_snippets/snippets_Literal_JsonValue.js";
import { snippets_Literal_Schema } from "./_snippets/snippets_Literal_Schema.js";
import { snippets_Literal_Schema_sparqlPatterns } from "./_snippets/snippets_Literal_Schema_sparqlPatterns.js";
import { snippets_Literal_filter_ } from "./_snippets/snippets_Literal_filter_.js";
import { snippets_Literal_fromJs } from "./_snippets/snippets_Literal_fromJs.js";
import { snippets_Literal_fromJsonObject } from "./_snippets/snippets_Literal_fromJsonObject.js";
import { snippets_Literal_fromRdfResourceValues } from "./_snippets/snippets_Literal_fromRdfResourceValues.js";
import { snippets_Literal_is } from "./_snippets/snippets_Literal_is.js";
import { snippets_Literal_sparqlWherePatterns } from "./_snippets/snippets_Literal_sparqlWherePatterns.js";
import { snippets_Literal_toJsonObject } from "./_snippets/snippets_Literal_toJsonObject.js";
import { snippets_Maybe_Filter } from "./_snippets/snippets_Maybe_Filter.js";
import { snippets_Maybe_Schema } from "./_snippets/snippets_Maybe_Schema.js";
import { snippets_Maybe_equals } from "./_snippets/snippets_Maybe_equals.js";
import { snippets_Maybe_filter_ } from "./_snippets/snippets_Maybe_filter_.js";
import { snippets_Maybe_fromJs } from "./_snippets/snippets_Maybe_fromJs.js";
import { snippets_Maybe_fromJsonObject } from "./_snippets/snippets_Maybe_fromJsonObject.js";
import { snippets_Maybe_fromJsonValue } from "./_snippets/snippets_Maybe_fromJsonValue.js";
import { snippets_Maybe_fromRdfResourceValues } from "./_snippets/snippets_Maybe_fromRdfResourceValues.js";
import { snippets_Maybe_hash } from "./_snippets/snippets_Maybe_hash.js";
import { snippets_Maybe_is } from "./_snippets/snippets_Maybe_is.js";
import { snippets_Maybe_sparqlConstructTriples } from "./_snippets/snippets_Maybe_sparqlConstructTriples.js";
import { snippets_Maybe_sparqlWherePatterns } from "./_snippets/snippets_Maybe_sparqlWherePatterns.js";
import { snippets_Maybe_toJsonObject } from "./_snippets/snippets_Maybe_toJsonObject.js";
import { snippets_Maybe_toJsonValue } from "./_snippets/snippets_Maybe_toJsonValue.js";
import { snippets_Maybe_validate } from "./_snippets/snippets_Maybe_validate.js";
import { snippets_Mutable } from "./_snippets/snippets_Mutable.js";
import { snippets_MutableList_fromJs } from "./_snippets/snippets_MutableList_fromJs.js";
import { snippets_MutableList_fromRdfResourceValues } from "./_snippets/snippets_MutableList_fromRdfResourceValues.js";
import { snippets_MutableSet_fromJsArray } from "./_snippets/snippets_MutableSet_fromJsArray.js";
import { snippets_MutableSet_fromJsScalar } from "./_snippets/snippets_MutableSet_fromJsScalar.js";
import { snippets_MutableSet_fromRdfResourceValues } from "./_snippets/snippets_MutableSet_fromRdfResourceValues.js";
import { snippets_NamedNode_Filter } from "./_snippets/snippets_NamedNode_Filter.js";
import { snippets_NamedNode_Schema } from "./_snippets/snippets_NamedNode_Schema.js";
import { snippets_NamedNode_Thunk_fromJs } from "./_snippets/snippets_NamedNode_Thunk_fromJs.js";
import { snippets_NamedNode_filter_ } from "./_snippets/snippets_NamedNode_filter_.js";
import { snippets_NamedNode_fromJs } from "./_snippets/snippets_NamedNode_fromJs.js";
import { snippets_NamedNode_fromJsonObject } from "./_snippets/snippets_NamedNode_fromJsonObject.js";
import { snippets_NamedNode_fromJsonString } from "./_snippets/snippets_NamedNode_fromJsonString.js";
import { snippets_NamedNode_fromRdfResourceValues } from "./_snippets/snippets_NamedNode_fromRdfResourceValues.js";
import { snippets_NamedNode_is } from "./_snippets/snippets_NamedNode_is.js";
import { snippets_NamedNode_parse } from "./_snippets/snippets_NamedNode_parse.js";
import { snippets_NamedNode_sparqlWherePatterns } from "./_snippets/snippets_NamedNode_sparqlWherePatterns.js";
import { snippets_NamedNode_toJsonObject } from "./_snippets/snippets_NamedNode_toJsonObject.js";
import { snippets_NamedNode_toJsonString } from "./_snippets/snippets_NamedNode_toJsonString.js";
import { snippets_NonEmptyArray_toJson } from "./_snippets/snippets_NonEmptyArray_toJson.js";
import { snippets_Numeric } from "./_snippets/snippets_Numeric.js";
import { snippets_Numeric_Filter } from "./_snippets/snippets_Numeric_Filter.js";
import { snippets_Numeric_Schema } from "./_snippets/snippets_Numeric_Schema.js";
import { snippets_Numeric_filter_ } from "./_snippets/snippets_Numeric_filter_.js";
import { snippets_Numeric_hash } from "./_snippets/snippets_Numeric_hash.js";
import { snippets_Numeric_sparqlWherePatterns } from "./_snippets/snippets_Numeric_sparqlWherePatterns.js";
import { snippets_ObjectSet } from "./_snippets/snippets_ObjectSet.js";
import { snippets_Primitive } from "./_snippets/snippets_Primitive.js";
import { snippets_PrimitiveLiteral } from "./_snippets/snippets_PrimitiveLiteral.js";
import { snippets_Primitive_toJsonObject } from "./_snippets/snippets_Primitive_toJsonObject.js";
import { snippets_Primitive_toJsonValue } from "./_snippets/snippets_Primitive_toJsonValue.js";
import { snippets_ProblemDetailsJson } from "./_snippets/snippets_ProblemDetailsJson.js";
import { snippets_PropertyPath } from "./_snippets/snippets_PropertyPath.js";
import { snippets_PropertyShapeProperty_Schema } from "./_snippets/snippets_PropertyShapeProperty_Schema.js";
import { snippets_PropertyShapeProperty_fromRdf } from "./_snippets/snippets_PropertyShapeProperty_fromRdf.js";
import { snippets_PropertyShapeProperty_sparqlConstructTriples } from "./_snippets/snippets_PropertyShapeProperty_sparqlConstructTriples.js";
import { snippets_PropertyShapeProperty_sparqlWherePatterns } from "./_snippets/snippets_PropertyShapeProperty_sparqlWherePatterns.js";
import { snippets_RdfjsDatasetObjectSet } from "./_snippets/snippets_RdfjsDatasetObjectSet.js";
import { snippets_Set_fromJsArray } from "./_snippets/snippets_Set_fromJsArray.js";
import { snippets_Set_fromJsScalar } from "./_snippets/snippets_Set_fromJsScalar.js";
import { snippets_Set_fromRdfResourceValues } from "./_snippets/snippets_Set_fromRdfResourceValues.js";
import { snippets_Set_sparqlConstructTriples } from "./_snippets/snippets_Set_sparqlConstructTriples.js";
import { snippets_Set_sparqlWherePatterns } from "./_snippets/snippets_Set_sparqlWherePatterns.js";
import { snippets_ShaclTypeProperty_fromRdf } from "./_snippets/snippets_ShaclTypeProperty_fromRdf.js";
import { snippets_ShaclTypeProperty_sparqlWherePatterns } from "./_snippets/snippets_ShaclTypeProperty_sparqlWherePatterns.js";
import { snippets_SparqlConstructQueryFunction } from "./_snippets/snippets_SparqlConstructQueryFunction.js";
import { snippets_SparqlConstructQueryStringFunction } from "./_snippets/snippets_SparqlConstructQueryStringFunction.js";
import { snippets_SparqlFilterPattern } from "./_snippets/snippets_SparqlFilterPattern.js";
import { snippets_SparqlObjectSet } from "./_snippets/snippets_SparqlObjectSet.js";
import { snippets_SparqlPattern } from "./_snippets/snippets_SparqlPattern.js";
import { snippets_SparqlPattern_isSolutionGenerating } from "./_snippets/snippets_SparqlPattern_isSolutionGenerating.js";
import { snippets_SparqlQueryClient } from "./_snippets/snippets_SparqlQueryClient.js";
import { snippets_String_Filter } from "./_snippets/snippets_String_Filter.js";
import { snippets_String_Schema } from "./_snippets/snippets_String_Schema.js";
import { snippets_String_filter_ } from "./_snippets/snippets_String_filter_.js";
import { snippets_String_fromJsonObject } from "./_snippets/snippets_String_fromJsonObject.js";
import { snippets_String_fromJsonString } from "./_snippets/snippets_String_fromJsonString.js";
import { snippets_String_fromRdfResourceValues } from "./_snippets/snippets_String_fromRdfResourceValues.js";
import { snippets_String_hash } from "./_snippets/snippets_String_hash.js";
import { snippets_String_is } from "./_snippets/snippets_String_is.js";
import { snippets_String_sparqlWherePatterns } from "./_snippets/snippets_String_sparqlWherePatterns.js";
import { snippets_Term } from "./_snippets/snippets_Term.js";
import { snippets_TermLike_fromRdfResourceValues } from "./_snippets/snippets_TermLike_fromRdfResourceValues.js";
import { snippets_Term_Filter } from "./_snippets/snippets_Term_Filter.js";
import { snippets_Term_Filter_sparqlPatterns } from "./_snippets/snippets_Term_Filter_sparqlPatterns.js";
import { snippets_Term_JsonObject } from "./_snippets/snippets_Term_JsonObject.js";
import { snippets_Term_JsonValue } from "./_snippets/snippets_Term_JsonValue.js";
import { snippets_Term_Schema } from "./_snippets/snippets_Term_Schema.js";
import { snippets_Term_Schema_sparqlPatterns } from "./_snippets/snippets_Term_Schema_sparqlPatterns.js";
import { snippets_Term_filter_ } from "./_snippets/snippets_Term_filter_.js";
import { snippets_Term_fromJsonObject } from "./_snippets/snippets_Term_fromJsonObject.js";
import { snippets_Term_fromRdfResourceValues } from "./_snippets/snippets_Term_fromRdfResourceValues.js";
import { snippets_Term_hash } from "./_snippets/snippets_Term_hash.js";
import { snippets_Term_is } from "./_snippets/snippets_Term_is.js";
import { snippets_Term_sparqlWherePatterns } from "./_snippets/snippets_Term_sparqlWherePatterns.js";
import { snippets_Term_toJsonObject } from "./_snippets/snippets_Term_toJsonObject.js";
import { snippets_ToJsonFunction } from "./_snippets/snippets_ToJsonFunction.js";
import { snippets_ToLoggableFunction } from "./_snippets/snippets_ToLoggableFunction.js";
import { snippets_ToRdfResourceFunction } from "./_snippets/snippets_ToRdfResourceFunction.js";
import { snippets_ToRdfResourceValuesFunction } from "./_snippets/snippets_ToRdfResourceValuesFunction.js";
import { snippets_ToStringFunction } from "./_snippets/snippets_ToStringFunction.js";
import { snippets_ToStringRecordFunction } from "./_snippets/snippets_ToStringRecordFunction.js";
import { snippets_TypeGuardFunction } from "./_snippets/snippets_TypeGuardFunction.js";
import { snippets_TypedLiteralJsonObject } from "./_snippets/snippets_TypedLiteralJsonObject.js";
import { snippets_UnknownError } from "./_snippets/snippets_UnknownError.js";
import { snippets_UnwrapR } from "./_snippets/snippets_UnwrapR.js";
import { snippets_ValidationFunction } from "./_snippets/snippets_ValidationFunction.js";
import { snippets_ValueSparqlConstructTriplesFunction } from "./_snippets/snippets_ValueSparqlConstructTriplesFunction.js";
import { snippets_ValueSparqlWherePatternsFunction } from "./_snippets/snippets_ValueSparqlWherePatternsFunction.js";
import { snippets__FromRdfResourceFunction } from "./_snippets/snippets__FromRdfResourceFunction.js";
import { snippets__ToRdfResourceFunction } from "./_snippets/snippets__ToRdfResourceFunction.js";
import { snippets_booleanEquals } from "./_snippets/snippets_booleanEquals.js";
import { snippets_compactRecord } from "./_snippets/snippets_compactRecord.js";
import { snippets_constrainPrimitive } from "./_snippets/snippets_constrainPrimitive.js";
import { snippets_deduplicateSparqlPatterns } from "./_snippets/snippets_deduplicateSparqlPatterns.js";
import { snippets_errorToProblemDetailsJson } from "./_snippets/snippets_errorToProblemDetailsJson.js";
import { snippets_identityFromJsFunction } from "./_snippets/snippets_identityFromJsFunction.js";
import { snippets_identityValidationFunction } from "./_snippets/snippets_identityValidationFunction.js";
import { snippets_liftSparqlPatterns } from "./_snippets/snippets_liftSparqlPatterns.js";
import { snippets_literalFactory } from "./_snippets/snippets_literalFactory.js";
import { snippets_missingResolver } from "./_snippets/snippets_missingResolver.js";
import { snippets_monkeyPatchObject } from "./_snippets/snippets_monkeyPatchObject.js";
import { snippets_normalizeSparqlWherePatterns } from "./_snippets/snippets_normalizeSparqlWherePatterns.js";
import { snippets_propertyEquals } from "./_snippets/snippets_propertyEquals.js";
import { snippets_rdfResourceIdentifierValues } from "./_snippets/snippets_rdfResourceIdentifierValues.js";
import { snippets_sequenceRecord } from "./_snippets/snippets_sequenceRecord.js";
import { snippets_sortSparqlPatterns } from "./_snippets/snippets_sortSparqlPatterns.js";
import { snippets_sparqlInstancesOfPattern } from "./_snippets/snippets_sparqlInstancesOfPattern.js";
import { snippets_sparqlPropertyPath } from "./_snippets/snippets_sparqlPropertyPath.js";
import { snippets_sparqlValueInPattern } from "./_snippets/snippets_sparqlValueInPattern.js";
import { snippets_strictEquals } from "./_snippets/snippets_strictEquals.js";
import { snippets_typedLiteralToJsonObject } from "./_snippets/snippets_typedLiteralToJsonObject.js";
import { snippets_validateMutableArray } from "./_snippets/snippets_validateMutableArray.js";
import { snippets_wrap_FromRdfResourceFunction } from "./_snippets/snippets_wrap_FromRdfResourceFunction.js";
import { snippets_wrap_ToRdfResourceFunction } from "./_snippets/snippets_wrap_ToRdfResourceFunction.js";
import { snippets_zValidator } from "./_snippets/snippets_zValidator.js";
import type { Imports } from "./Imports.js";
import { rdfjsTermExpression } from "./rdfjsTermExpression.js";
import type { Snippet } from "./Snippet.js";
import type { SnippetFactory } from "./SnippetFactory.js";
import type { TsGenerator } from "./TsGenerator.js";
import {
  type Code,
  code,
  conditionalOutput,
  literalOf,
} from "./ts-poet-wrapper.js";

export class Snippets {
  private readonly configuration: TsGenerator.Configuration;
  private readonly imports: Imports;
  private readonly logger: Logger;
  private readonly rdfjsNamedNodeSnippets = new TermMap<
    NamedNode,
    Maybe<Snippet>
  >();

  constructor({
    configuration,
    imports,
    logger,
  }: {
    configuration: TsGenerator.Configuration;
    imports: Imports;
    logger: Logger;
  }) {
    this.configuration = configuration;
    this.imports = imports;
    this.logger = logger;
  }

  @Memoize()
  get AbstractSyncObjectSet(): Snippet {
    return this.snippet(snippets_AbstractSyncObjectSet);
  }

  @Memoize()
  get Array_equals(): Snippet {
    return this.snippet(snippets_Array_equals);
  }

  @Memoize()
  get Array_filter(): Snippet {
    return this.snippet(snippets_Array_filter);
  }

  @Memoize()
  get Array_fromJson(): Snippet {
    return this.snippet(snippets_Array_fromJson);
  }

  @Memoize()
  get Array_hash(): Snippet {
    return this.snippet(snippets_Array_hash);
  }

  @Memoize()
  get Array_intersection(): Snippet {
    return this.snippet(snippets_Array_intersection);
  }

  @Memoize()
  get Array_is(): Snippet {
    return this.snippet(snippets_Array_is);
  }

  @Memoize()
  get Array_toJson(): Snippet {
    return this.snippet(snippets_Array_toJson);
  }

  @Memoize()
  get Array_validate(): Snippet {
    return this.snippet(snippets_Array_validate);
  }

  @Memoize()
  get BigDecimal_filter(): Snippet {
    return this.snippet(snippets_BigDecimal_filter);
  }

  @Memoize()
  get BigDecimal_fromJs(): Snippet {
    return this.snippet(snippets_BigDecimal_fromJs);
  }

  @Memoize()
  get BigDecimal_fromJsonObject(): Snippet {
    return this.snippet(snippets_BigDecimal_fromJsonObject);
  }

  @Memoize()
  get BigDecimal_fromJsonString(): Snippet {
    return this.snippet(snippets_BigDecimal_fromJsonString);
  }

  @Memoize()
  get BigDecimal_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_BigDecimal_fromRdfResourceValues);
  }

  @Memoize()
  get BigDecimal_hash(): Snippet {
    return this.snippet(snippets_BigDecimal_hash);
  }

  @Memoize()
  get BigDecimal_is(): Snippet {
    return this.snippet(snippets_BigDecimal_is);
  }

  @Memoize()
  get BigDecimal_jsonSchema(): Snippet {
    return this.snippet(snippets_BigDecimal_jsonSchema);
  }

  @Memoize()
  get BigDecimal_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_BigDecimal_sparqlWherePatterns);
  }

  @Memoize()
  get BigDecimal_toJsonObject(): Snippet {
    return this.snippet(snippets_BigDecimal_toJsonObject);
  }

  @Memoize()
  get BigDecimal_toJsonString(): Snippet {
    return this.snippet(snippets_BigDecimal_toJsonString);
  }

  @Memoize()
  get BigInt_fromJs(): Snippet {
    return this.snippet(snippets_BigInt_fromJs);
  }

  @Memoize()
  get BigInt_fromJsonObject(): Snippet {
    return this.snippet(snippets_BigInt_fromJsonObject);
  }

  @Memoize()
  get BigInt_fromJsonString(): Snippet {
    return this.snippet(snippets_BigInt_fromJsonString);
  }

  @Memoize()
  get BigInt_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_BigInt_fromRdfResourceValues);
  }

  @Memoize()
  get BigInt_is(): Snippet {
    return this.snippet(snippets_BigInt_is);
  }

  @Memoize()
  get BigInt_jsonSchema(): Snippet {
    return this.snippet(snippets_BigInt_jsonSchema);
  }

  @Memoize()
  get BigInt_toJsonObject(): Snippet {
    return this.snippet(snippets_BigInt_toJsonObject);
  }

  @Memoize()
  get BigInt_toJsonString(): Snippet {
    return this.snippet(snippets_BigInt_toJsonString);
  }

  @Memoize()
  get BlankNode_Filter(): Snippet {
    return this.snippet(snippets_BlankNode_Filter);
  }

  @Memoize()
  get BlankNode_Schema(): Snippet {
    return this.snippet(snippets_BlankNode_Schema);
  }

  @Memoize()
  get BlankNode_Thunk_fromJs(): Snippet {
    return this.snippet(snippets_BlankNode_Thunk_fromJs);
  }

  @Memoize()
  get BlankNode_filter_(): Snippet {
    return this.snippet(snippets_BlankNode_filter_);
  }

  @Memoize()
  get BlankNode_fromJs(): Snippet {
    return this.snippet(snippets_BlankNode_fromJs);
  }

  @Memoize()
  get BlankNode_fromJsonObject(): Snippet {
    return this.snippet(snippets_BlankNode_fromJsonObject);
  }

  @Memoize()
  get BlankNode_fromJsonString(): Snippet {
    return this.snippet(snippets_BlankNode_fromJsonString);
  }

  @Memoize()
  get BlankNode_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_BlankNode_fromRdfResourceValues);
  }

  @Memoize()
  get BlankNode_is(): Snippet {
    return this.snippet(snippets_BlankNode_is);
  }

  @Memoize()
  get BlankNode_parse(): Snippet {
    return this.snippet(snippets_BlankNode_parse);
  }

  @Memoize()
  get BlankNode_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_BlankNode_sparqlWherePatterns);
  }

  @Memoize()
  get BlankNode_toJsonObject(): Snippet {
    return this.snippet(snippets_BlankNode_toJsonObject);
  }

  @Memoize()
  get BlankNode_toJsonString(): Snippet {
    return this.snippet(snippets_BlankNode_toJsonString);
  }

  @Memoize()
  get Boolean_Filter(): Snippet {
    return this.snippet(snippets_Boolean_Filter);
  }

  @Memoize()
  get Boolean_Schema(): Snippet {
    return this.snippet(snippets_Boolean_Schema);
  }

  @Memoize()
  get Boolean_filter_(): Snippet {
    return this.snippet(snippets_Boolean_filter_);
  }

  @Memoize()
  get Boolean_fromJsonBoolean(): Snippet {
    return this.snippet(snippets_Boolean_fromJsonBoolean);
  }

  @Memoize()
  get Boolean_fromJsonObject(): Snippet {
    return this.snippet(snippets_Boolean_fromJsonObject);
  }

  @Memoize()
  get Boolean_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Boolean_fromRdfResourceValues);
  }

  @Memoize()
  get Boolean_hash(): Snippet {
    return this.snippet(snippets_Boolean_hash);
  }

  @Memoize()
  get Boolean_is(): Snippet {
    return this.snippet(snippets_Boolean_is);
  }

  @Memoize()
  get Boolean_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Boolean_sparqlWherePatterns);
  }

  @Memoize()
  get Collection_Filter(): Snippet {
    return this.snippet(snippets_Collection_Filter);
  }

  @Memoize()
  get Collection_Schema(): Snippet {
    return this.snippet(snippets_Collection_Schema);
  }

  @Memoize()
  get ConstNamedNode(): Snippet {
    return this.snippet(snippets_ConstNamedNode);
  }

  @Memoize()
  get ConstNamedNode_Thunk_fromJs(): Snippet {
    return this.snippet(snippets_ConstNamedNode_Thunk_fromJs);
  }

  @Memoize()
  get ConstNamedNode_fromJs(): Snippet {
    return this.snippet(snippets_ConstNamedNode_fromJs);
  }

  @Memoize()
  get ConstNamedNode_fromJsonObject(): Snippet {
    return this.snippet(snippets_ConstNamedNode_fromJsonObject);
  }

  @Memoize()
  get ConstNamedNode_fromJsonString(): Snippet {
    return this.snippet(snippets_ConstNamedNode_fromJsonString);
  }

  @Memoize()
  get DateTime_fromJsonObject(): Snippet {
    return this.snippet(snippets_DateTime_fromJsonObject);
  }

  @Memoize()
  get DateTime_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_DateTime_fromRdfResourceValues);
  }

  @Memoize()
  get DateTime_hash(): Snippet {
    return this.snippet(snippets_DateTime_hash);
  }

  @Memoize()
  get DateTime_jsonSchema(): Snippet {
    return this.snippet(snippets_DateTime_jsonSchema);
  }

  @Memoize()
  get DateTime_toJsonString(): Snippet {
    return this.snippet(snippets_DateTime_toJsonString);
  }

  @Memoize()
  get Date_Filter(): Snippet {
    return this.snippet(snippets_Date_Filter);
  }

  @Memoize()
  get Date_Schema(): Snippet {
    return this.snippet(snippets_Date_Schema);
  }

  @Memoize()
  get Date_equals(): Snippet {
    return this.snippet(snippets_Date_equals);
  }

  @Memoize()
  get Date_filter_(): Snippet {
    return this.snippet(snippets_Date_filter_);
  }

  @Memoize()
  get Date_fromJsonObject(): Snippet {
    return this.snippet(snippets_Date_fromJsonObject);
  }

  @Memoize()
  get Date_fromJsonString(): Snippet {
    return this.snippet(snippets_Date_fromJsonString);
  }

  @Memoize()
  get Date_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Date_fromRdfResourceValues);
  }

  @Memoize()
  get Date_hash(): Snippet {
    return this.snippet(snippets_Date_hash);
  }

  @Memoize()
  get Date_is(): Snippet {
    return this.snippet(snippets_Date_is);
  }

  @Memoize()
  get Date_jsonSchema(): Snippet {
    return this.snippet(snippets_Date_jsonSchema);
  }

  @Memoize()
  get Date_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Date_sparqlWherePatterns);
  }

  @Memoize()
  get Date_toIsoDateString(): Snippet {
    return this.snippet(snippets_Date_toIsoDateString);
  }

  @Memoize()
  get Date_toJsonObject(): Snippet {
    return this.snippet(snippets_Date_toJsonObject);
  }

  @Memoize()
  get Date_toJsonString(): Snippet {
    return this.snippet(snippets_Date_toJsonString);
  }

  @Memoize()
  get DefaultValue_Schema(): Snippet {
    return this.snippet(snippets_DefaultValue_Schema);
  }

  @Memoize()
  get DefaultValue_fromJs(): Snippet {
    return this.snippet(snippets_DefaultValue_fromJs);
  }

  @Memoize()
  get DefaultValue_fromJsonObject(): Snippet {
    return this.snippet(snippets_DefaultValue_fromJsonObject);
  }

  @Memoize()
  get DefaultValue_fromJsonValue(): Snippet {
    return this.snippet(snippets_DefaultValue_fromJsonValue);
  }

  @Memoize()
  get DefaultValue_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_DefaultValue_fromRdfResourceValues);
  }

  @Memoize()
  get DefaultValue_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_DefaultValue_sparqlWherePatterns);
  }

  @Memoize()
  get EqualsFunction(): Snippet {
    return this.snippet(snippets_EqualsFunction);
  }

  @Memoize()
  get EqualsResult(): Snippet {
    return this.snippet(snippets_EqualsResult);
  }

  @Memoize()
  get FilterFunction(): Snippet {
    return this.snippet(snippets_FilterFunction);
  }

  @Memoize()
  get Float_fromJsonNumber(): Snippet {
    return this.snippet(snippets_Float_fromJsonNumber);
  }

  @Memoize()
  get Float_fromJsonObject(): Snippet {
    return this.snippet(snippets_Float_fromJsonObject);
  }

  @Memoize()
  get Float_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Float_fromRdfResourceValues);
  }

  @Memoize()
  get Float_is(): Snippet {
    return this.snippet(snippets_Float_is);
  }

  @Memoize()
  get FocusSparqlConstructTriplesFunction(): Snippet {
    return this.snippet(snippets_FocusSparqlConstructTriplesFunction);
  }

  @Memoize()
  get FocusSparqlWherePatternsFunction(): Snippet {
    return this.snippet(snippets_FocusSparqlWherePatternsFunction);
  }

  @Memoize()
  get FromJsFunction(): Snippet {
    return this.snippet(snippets_FromJsFunction);
  }

  @Memoize()
  get FromJsonFunction(): Snippet {
    return this.snippet(snippets_FromJsonFunction);
  }

  @Memoize()
  get FromRdfResourceFunction(): Snippet {
    return this.snippet(snippets_FromRdfResourceFunction);
  }

  @Memoize()
  get FromRdfResourceValuesFunction(): Snippet {
    return this.snippet(snippets_FromRdfResourceValuesFunction);
  }

  @Memoize()
  get HashFunction(): Snippet {
    return this.snippet(snippets_HashFunction);
  }

  @Memoize()
  get Hasher(): Snippet {
    return this.snippet(snippets_Hasher);
  }

  @Memoize()
  get Identifier(): Snippet {
    return this.snippet(snippets_Identifier);
  }

  @Memoize()
  get IdentifierSet(): Snippet {
    return this.snippet(snippets_IdentifierSet);
  }

  @Memoize()
  get Identifier_Filter(): Snippet {
    return this.snippet(snippets_Identifier_Filter);
  }

  @Memoize()
  get Identifier_JsonObject(): Snippet {
    return this.snippet(snippets_Identifier_JsonObject);
  }

  @Memoize()
  get Identifier_Schema(): Snippet {
    return this.snippet(snippets_Identifier_Schema);
  }

  @Memoize()
  get Identifier_Thunk_fromJs(): Snippet {
    return this.snippet(snippets_Identifier_Thunk_fromJs);
  }

  @Memoize()
  get Identifier_filter_(): Snippet {
    return this.snippet(snippets_Identifier_filter_);
  }

  @Memoize()
  get Identifier_fromJs(): Snippet {
    return this.snippet(snippets_Identifier_fromJs);
  }

  @Memoize()
  get Identifier_fromJsonObject(): Snippet {
    return this.snippet(snippets_Identifier_fromJsonObject);
  }

  @Memoize()
  get Identifier_fromJsonString(): Snippet {
    return this.snippet(snippets_Identifier_fromJsonString);
  }

  @Memoize()
  get Identifier_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Identifier_fromRdfResourceValues);
  }

  @Memoize()
  get Identifier_is(): Snippet {
    return this.snippet(snippets_Identifier_is);
  }

  @Memoize()
  get Identifier_parse(): Snippet {
    return this.snippet(snippets_Identifier_parse);
  }

  @Memoize()
  get Identifier_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Identifier_sparqlWherePatterns);
  }

  @Memoize()
  get Identifier_toJsonObject(): Snippet {
    return this.snippet(snippets_Identifier_toJsonObject);
  }

  @Memoize()
  get Identifier_toJsonString(): Snippet {
    return this.snippet(snippets_Identifier_toJsonString);
  }

  @Memoize()
  get Int_fromJsonNumber(): Snippet {
    return this.snippet(snippets_Int_fromJsonNumber);
  }

  @Memoize()
  get Int_fromJsonObject(): Snippet {
    return this.snippet(snippets_Int_fromJsonObject);
  }

  @Memoize()
  get Int_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Int_fromRdfResourceValues);
  }

  @Memoize()
  get Int_is(): Snippet {
    return this.snippet(snippets_Int_is);
  }

  @Memoize()
  get LangString_JsonObject(): Snippet {
    return this.snippet(snippets_LangString_JsonObject);
  }

  @Memoize()
  get LangString_Schema(): Snippet {
    return this.snippet(snippets_LangString_Schema);
  }

  @Memoize()
  get LangString_fromJs(): Snippet {
    return this.snippet(snippets_LangString_fromJs);
  }

  @Memoize()
  get LangString_fromJsonObject(): Snippet {
    return this.snippet(snippets_LangString_fromJsonObject);
  }

  @Memoize()
  get LangString_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_LangString_fromRdfResourceValues);
  }

  @Memoize()
  get LangString_is(): Snippet {
    return this.snippet(snippets_LangString_is);
  }

  @Memoize()
  get LangString_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_LangString_sparqlWherePatterns);
  }

  @Memoize()
  get LangString_toJsonObject(): Snippet {
    return this.snippet(snippets_LangString_toJsonObject);
  }

  @Memoize()
  get Lazy(): Snippet {
    return this.snippet(snippets_Lazy);
  }

  @Memoize()
  get LazyOption(): Snippet {
    return this.snippet(snippets_LazyOption);
  }

  @Memoize()
  get LazyOption_fromJs(): Snippet {
    return this.snippet(snippets_LazyOption_fromJs);
  }

  @Memoize()
  get LazySchema(): Snippet {
    return this.snippet(snippets_LazySchema);
  }

  @Memoize()
  get LazySet(): Snippet {
    return this.snippet(snippets_LazySet);
  }

  @Memoize()
  get LazySet_fromJs(): Snippet {
    return this.snippet(snippets_LazySet_fromJs);
  }

  @Memoize()
  get Lazy_fromJs(): Snippet {
    return this.snippet(snippets_Lazy_fromJs);
  }

  @Memoize()
  get List_fromJs(): Snippet {
    return this.snippet(snippets_List_fromJs);
  }

  @Memoize()
  get List_fromJsonObject(): Snippet {
    return this.snippet(snippets_List_fromJsonObject);
  }

  @Memoize()
  get List_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_List_fromRdfResourceValues);
  }

  @Memoize()
  get List_sparqlConstructTriples(): Snippet {
    return this.snippet(snippets_List_sparqlConstructTriples);
  }

  @Memoize()
  get List_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_List_sparqlWherePatterns);
  }

  @Memoize()
  get List_toJsonObject(): Snippet {
    return this.snippet(snippets_List_toJsonObject);
  }

  @Memoize()
  get Literal_Filter(): Snippet {
    return this.snippet(snippets_Literal_Filter);
  }

  @Memoize()
  get Literal_JsonObject(): Snippet {
    return this.snippet(snippets_Literal_JsonObject);
  }

  @Memoize()
  get Literal_JsonValue(): Snippet {
    return this.snippet(snippets_Literal_JsonValue);
  }

  @Memoize()
  get Literal_Schema(): Snippet {
    return this.snippet(snippets_Literal_Schema);
  }

  @Memoize()
  get Literal_Schema_sparqlPatterns(): Snippet {
    return this.snippet(snippets_Literal_Schema_sparqlPatterns);
  }

  @Memoize()
  get Literal_filter_(): Snippet {
    return this.snippet(snippets_Literal_filter_);
  }

  @Memoize()
  get Literal_fromJs(): Snippet {
    return this.snippet(snippets_Literal_fromJs);
  }

  @Memoize()
  get Literal_fromJsonObject(): Snippet {
    return this.snippet(snippets_Literal_fromJsonObject);
  }

  @Memoize()
  get Literal_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Literal_fromRdfResourceValues);
  }

  @Memoize()
  get Literal_is(): Snippet {
    return this.snippet(snippets_Literal_is);
  }

  @Memoize()
  get Literal_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Literal_sparqlWherePatterns);
  }

  @Memoize()
  get Literal_toJsonObject(): Snippet {
    return this.snippet(snippets_Literal_toJsonObject);
  }

  @Memoize()
  get Maybe_Filter(): Snippet {
    return this.snippet(snippets_Maybe_Filter);
  }

  @Memoize()
  get Maybe_Schema(): Snippet {
    return this.snippet(snippets_Maybe_Schema);
  }

  @Memoize()
  get Maybe_equals(): Snippet {
    return this.snippet(snippets_Maybe_equals);
  }

  @Memoize()
  get Maybe_filter_(): Snippet {
    return this.snippet(snippets_Maybe_filter_);
  }

  @Memoize()
  get Maybe_fromJs(): Snippet {
    return this.snippet(snippets_Maybe_fromJs);
  }

  @Memoize()
  get Maybe_fromJsonObject(): Snippet {
    return this.snippet(snippets_Maybe_fromJsonObject);
  }

  @Memoize()
  get Maybe_fromJsonValue(): Snippet {
    return this.snippet(snippets_Maybe_fromJsonValue);
  }

  @Memoize()
  get Maybe_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Maybe_fromRdfResourceValues);
  }

  @Memoize()
  get Maybe_hash(): Snippet {
    return this.snippet(snippets_Maybe_hash);
  }

  @Memoize()
  get Maybe_is(): Snippet {
    return this.snippet(snippets_Maybe_is);
  }

  @Memoize()
  get Maybe_sparqlConstructTriples(): Snippet {
    return this.snippet(snippets_Maybe_sparqlConstructTriples);
  }

  @Memoize()
  get Maybe_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Maybe_sparqlWherePatterns);
  }

  @Memoize()
  get Maybe_toJsonObject(): Snippet {
    return this.snippet(snippets_Maybe_toJsonObject);
  }

  @Memoize()
  get Maybe_toJsonValue(): Snippet {
    return this.snippet(snippets_Maybe_toJsonValue);
  }

  @Memoize()
  get Maybe_validate(): Snippet {
    return this.snippet(snippets_Maybe_validate);
  }

  @Memoize()
  get Mutable(): Snippet {
    return this.snippet(snippets_Mutable);
  }

  @Memoize()
  get MutableList_fromJs(): Snippet {
    return this.snippet(snippets_MutableList_fromJs);
  }

  @Memoize()
  get MutableList_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_MutableList_fromRdfResourceValues);
  }

  @Memoize()
  get MutableSet_fromJsArray(): Snippet {
    return this.snippet(snippets_MutableSet_fromJsArray);
  }

  @Memoize()
  get MutableSet_fromJsScalar(): Snippet {
    return this.snippet(snippets_MutableSet_fromJsScalar);
  }

  @Memoize()
  get MutableSet_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_MutableSet_fromRdfResourceValues);
  }

  @Memoize()
  get NamedNode_Filter(): Snippet {
    return this.snippet(snippets_NamedNode_Filter);
  }

  @Memoize()
  get NamedNode_Schema(): Snippet {
    return this.snippet(snippets_NamedNode_Schema);
  }

  @Memoize()
  get NamedNode_Thunk_fromJs(): Snippet {
    return this.snippet(snippets_NamedNode_Thunk_fromJs);
  }

  @Memoize()
  get NamedNode_filter_(): Snippet {
    return this.snippet(snippets_NamedNode_filter_);
  }

  @Memoize()
  get NamedNode_fromJs(): Snippet {
    return this.snippet(snippets_NamedNode_fromJs);
  }

  @Memoize()
  get NamedNode_fromJsonObject(): Snippet {
    return this.snippet(snippets_NamedNode_fromJsonObject);
  }

  @Memoize()
  get NamedNode_fromJsonString(): Snippet {
    return this.snippet(snippets_NamedNode_fromJsonString);
  }

  @Memoize()
  get NamedNode_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_NamedNode_fromRdfResourceValues);
  }

  @Memoize()
  get NamedNode_is(): Snippet {
    return this.snippet(snippets_NamedNode_is);
  }

  @Memoize()
  get NamedNode_parse(): Snippet {
    return this.snippet(snippets_NamedNode_parse);
  }

  @Memoize()
  get NamedNode_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_NamedNode_sparqlWherePatterns);
  }

  @Memoize()
  get NamedNode_toJsonObject(): Snippet {
    return this.snippet(snippets_NamedNode_toJsonObject);
  }

  @Memoize()
  get NamedNode_toJsonString(): Snippet {
    return this.snippet(snippets_NamedNode_toJsonString);
  }

  @Memoize()
  get NonEmptyArray_toJson(): Snippet {
    return this.snippet(snippets_NonEmptyArray_toJson);
  }

  @Memoize()
  get Numeric(): Snippet {
    return this.snippet(snippets_Numeric);
  }

  @Memoize()
  get Numeric_Filter(): Snippet {
    return this.snippet(snippets_Numeric_Filter);
  }

  @Memoize()
  get Numeric_Schema(): Snippet {
    return this.snippet(snippets_Numeric_Schema);
  }

  @Memoize()
  get Numeric_filter_(): Snippet {
    return this.snippet(snippets_Numeric_filter_);
  }

  @Memoize()
  get Numeric_hash(): Snippet {
    return this.snippet(snippets_Numeric_hash);
  }

  @Memoize()
  get Numeric_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Numeric_sparqlWherePatterns);
  }

  @Memoize()
  get ObjectSet(): Snippet {
    return this.snippet(snippets_ObjectSet);
  }

  @Memoize()
  get Primitive(): Snippet {
    return this.snippet(snippets_Primitive);
  }

  @Memoize()
  get PrimitiveLiteral(): Snippet {
    return this.snippet(snippets_PrimitiveLiteral);
  }

  @Memoize()
  get Primitive_toJsonObject(): Snippet {
    return this.snippet(snippets_Primitive_toJsonObject);
  }

  @Memoize()
  get Primitive_toJsonValue(): Snippet {
    return this.snippet(snippets_Primitive_toJsonValue);
  }

  @Memoize()
  get ProblemDetailsJson(): Snippet {
    return this.snippet(snippets_ProblemDetailsJson);
  }

  @Memoize()
  get PropertyPath(): Snippet {
    return this.snippet(snippets_PropertyPath);
  }

  @Memoize()
  get PropertyShapeProperty_Schema(): Snippet {
    return this.snippet(snippets_PropertyShapeProperty_Schema);
  }

  @Memoize()
  get PropertyShapeProperty_fromRdf(): Snippet {
    return this.snippet(snippets_PropertyShapeProperty_fromRdf);
  }

  @Memoize()
  get PropertyShapeProperty_sparqlConstructTriples(): Snippet {
    return this.snippet(snippets_PropertyShapeProperty_sparqlConstructTriples);
  }

  @Memoize()
  get PropertyShapeProperty_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_PropertyShapeProperty_sparqlWherePatterns);
  }

  @Memoize()
  get RdfjsDatasetObjectSet(): Snippet {
    return this.snippet(snippets_RdfjsDatasetObjectSet);
  }

  @Memoize()
  get Set_fromJsArray(): Snippet {
    return this.snippet(snippets_Set_fromJsArray);
  }

  @Memoize()
  get Set_fromJsScalar(): Snippet {
    return this.snippet(snippets_Set_fromJsScalar);
  }

  @Memoize()
  get Set_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Set_fromRdfResourceValues);
  }

  @Memoize()
  get Set_sparqlConstructTriples(): Snippet {
    return this.snippet(snippets_Set_sparqlConstructTriples);
  }

  @Memoize()
  get Set_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Set_sparqlWherePatterns);
  }

  @Memoize()
  get ShaclTypeProperty_fromRdf(): Snippet {
    return this.snippet(snippets_ShaclTypeProperty_fromRdf);
  }

  @Memoize()
  get ShaclTypeProperty_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_ShaclTypeProperty_sparqlWherePatterns);
  }

  @Memoize()
  get SparqlConstructQueryFunction(): Snippet {
    return this.snippet(snippets_SparqlConstructQueryFunction);
  }

  @Memoize()
  get SparqlConstructQueryStringFunction(): Snippet {
    return this.snippet(snippets_SparqlConstructQueryStringFunction);
  }

  @Memoize()
  get SparqlFilterPattern(): Snippet {
    return this.snippet(snippets_SparqlFilterPattern);
  }

  @Memoize()
  get SparqlObjectSet(): Snippet {
    return this.snippet(snippets_SparqlObjectSet);
  }

  @Memoize()
  get SparqlPattern(): Snippet {
    return this.snippet(snippets_SparqlPattern);
  }

  @Memoize()
  get SparqlPattern_isSolutionGenerating(): Snippet {
    return this.snippet(snippets_SparqlPattern_isSolutionGenerating);
  }

  @Memoize()
  get SparqlQueryClient(): Snippet {
    return this.snippet(snippets_SparqlQueryClient);
  }

  @Memoize()
  get String_Filter(): Snippet {
    return this.snippet(snippets_String_Filter);
  }

  @Memoize()
  get String_Schema(): Snippet {
    return this.snippet(snippets_String_Schema);
  }

  @Memoize()
  get String_filter_(): Snippet {
    return this.snippet(snippets_String_filter_);
  }

  @Memoize()
  get String_fromJsonObject(): Snippet {
    return this.snippet(snippets_String_fromJsonObject);
  }

  @Memoize()
  get String_fromJsonString(): Snippet {
    return this.snippet(snippets_String_fromJsonString);
  }

  @Memoize()
  get String_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_String_fromRdfResourceValues);
  }

  @Memoize()
  get String_hash(): Snippet {
    return this.snippet(snippets_String_hash);
  }

  @Memoize()
  get String_is(): Snippet {
    return this.snippet(snippets_String_is);
  }

  @Memoize()
  get String_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_String_sparqlWherePatterns);
  }

  @Memoize()
  get Term(): Snippet {
    return this.snippet(snippets_Term);
  }

  @Memoize()
  get TermLike_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_TermLike_fromRdfResourceValues);
  }

  @Memoize()
  get Term_Filter(): Snippet {
    return this.snippet(snippets_Term_Filter);
  }

  @Memoize()
  get Term_Filter_sparqlPatterns(): Snippet {
    return this.snippet(snippets_Term_Filter_sparqlPatterns);
  }

  @Memoize()
  get Term_JsonObject(): Snippet {
    return this.snippet(snippets_Term_JsonObject);
  }

  @Memoize()
  get Term_JsonValue(): Snippet {
    return this.snippet(snippets_Term_JsonValue);
  }

  @Memoize()
  get Term_Schema(): Snippet {
    return this.snippet(snippets_Term_Schema);
  }

  @Memoize()
  get Term_Schema_sparqlPatterns(): Snippet {
    return this.snippet(snippets_Term_Schema_sparqlPatterns);
  }

  @Memoize()
  get Term_filter_(): Snippet {
    return this.snippet(snippets_Term_filter_);
  }

  @Memoize()
  get Term_fromJsonObject(): Snippet {
    return this.snippet(snippets_Term_fromJsonObject);
  }

  @Memoize()
  get Term_fromRdfResourceValues(): Snippet {
    return this.snippet(snippets_Term_fromRdfResourceValues);
  }

  @Memoize()
  get Term_hash(): Snippet {
    return this.snippet(snippets_Term_hash);
  }

  @Memoize()
  get Term_is(): Snippet {
    return this.snippet(snippets_Term_is);
  }

  @Memoize()
  get Term_sparqlWherePatterns(): Snippet {
    return this.snippet(snippets_Term_sparqlWherePatterns);
  }

  @Memoize()
  get Term_toJsonObject(): Snippet {
    return this.snippet(snippets_Term_toJsonObject);
  }

  @Memoize()
  get ToJsonFunction(): Snippet {
    return this.snippet(snippets_ToJsonFunction);
  }

  @Memoize()
  get ToLoggableFunction(): Snippet {
    return this.snippet(snippets_ToLoggableFunction);
  }

  @Memoize()
  get ToRdfResourceFunction(): Snippet {
    return this.snippet(snippets_ToRdfResourceFunction);
  }

  @Memoize()
  get ToRdfResourceValuesFunction(): Snippet {
    return this.snippet(snippets_ToRdfResourceValuesFunction);
  }

  @Memoize()
  get ToStringFunction(): Snippet {
    return this.snippet(snippets_ToStringFunction);
  }

  @Memoize()
  get ToStringRecordFunction(): Snippet {
    return this.snippet(snippets_ToStringRecordFunction);
  }

  @Memoize()
  get TypeGuardFunction(): Snippet {
    return this.snippet(snippets_TypeGuardFunction);
  }

  @Memoize()
  get TypedLiteralJsonObject(): Snippet {
    return this.snippet(snippets_TypedLiteralJsonObject);
  }

  @Memoize()
  get UnknownError(): Snippet {
    return this.snippet(snippets_UnknownError);
  }

  @Memoize()
  get UnwrapR(): Snippet {
    return this.snippet(snippets_UnwrapR);
  }

  @Memoize()
  get ValidationFunction(): Snippet {
    return this.snippet(snippets_ValidationFunction);
  }

  @Memoize()
  get ValueSparqlConstructTriplesFunction(): Snippet {
    return this.snippet(snippets_ValueSparqlConstructTriplesFunction);
  }

  @Memoize()
  get ValueSparqlWherePatternsFunction(): Snippet {
    return this.snippet(snippets_ValueSparqlWherePatternsFunction);
  }

  @Memoize()
  get _FromRdfResourceFunction(): Snippet {
    return this.snippet(snippets__FromRdfResourceFunction);
  }

  @Memoize()
  get _ToRdfResourceFunction(): Snippet {
    return this.snippet(snippets__ToRdfResourceFunction);
  }

  @Memoize()
  get booleanEquals(): Snippet {
    return this.snippet(snippets_booleanEquals);
  }

  @Memoize()
  get compactRecord(): Snippet {
    return this.snippet(snippets_compactRecord);
  }

  @Memoize()
  get constrainPrimitive(): Snippet {
    return this.snippet(snippets_constrainPrimitive);
  }

  @Memoize()
  get deduplicateSparqlPatterns(): Snippet {
    return this.snippet(snippets_deduplicateSparqlPatterns);
  }

  @Memoize()
  get errorToProblemDetailsJson(): Snippet {
    return this.snippet(snippets_errorToProblemDetailsJson);
  }

  @Memoize()
  get identityFromJsFunction(): Snippet {
    return this.snippet(snippets_identityFromJsFunction);
  }

  @Memoize()
  get identityValidationFunction(): Snippet {
    return this.snippet(snippets_identityValidationFunction);
  }

  @Memoize()
  get liftSparqlPatterns(): Snippet {
    return this.snippet(snippets_liftSparqlPatterns);
  }

  @Memoize()
  get literalFactory(): Snippet {
    return this.snippet(snippets_literalFactory);
  }

  @Memoize()
  get missingResolver(): Snippet {
    return this.snippet(snippets_missingResolver);
  }

  @Memoize()
  get monkeyPatchObject(): Snippet {
    return this.snippet(snippets_monkeyPatchObject);
  }

  @Memoize()
  get normalizeSparqlWherePatterns(): Snippet {
    return this.snippet(snippets_normalizeSparqlWherePatterns);
  }

  @Memoize()
  get propertyEquals(): Snippet {
    return this.snippet(snippets_propertyEquals);
  }

  @Memoize()
  get rdfResourceIdentifierValues(): Snippet {
    return this.snippet(snippets_rdfResourceIdentifierValues);
  }

  @Memoize()
  get sequenceRecord(): Snippet {
    return this.snippet(snippets_sequenceRecord);
  }

  @Memoize()
  get sortSparqlPatterns(): Snippet {
    return this.snippet(snippets_sortSparqlPatterns);
  }

  @Memoize()
  get sparqlInstancesOfPattern(): Snippet {
    return this.snippet(snippets_sparqlInstancesOfPattern);
  }

  @Memoize()
  get sparqlPropertyPath(): Snippet {
    return this.snippet(snippets_sparqlPropertyPath);
  }

  @Memoize()
  get sparqlValueInPattern(): Snippet {
    return this.snippet(snippets_sparqlValueInPattern);
  }

  @Memoize()
  get strictEquals(): Snippet {
    return this.snippet(snippets_strictEquals);
  }

  @Memoize()
  get typedLiteralToJsonObject(): Snippet {
    return this.snippet(snippets_typedLiteralToJsonObject);
  }

  @Memoize()
  get validateMutableArray(): Snippet {
    return this.snippet(snippets_validateMutableArray);
  }

  @Memoize()
  get wrap_FromRdfResourceFunction(): Snippet {
    return this.snippet(snippets_wrap_FromRdfResourceFunction);
  }

  @Memoize()
  get wrap_ToRdfResourceFunction(): Snippet {
    return this.snippet(snippets_wrap_ToRdfResourceFunction);
  }

  @Memoize()
  get zValidator(): Snippet {
    return this.snippet(snippets_zValidator);
  }

  get ifUsed(): Code[] {
    const snippets: Snippet[] = [];

    for (const [key, descriptor] of Object.entries(
      Object.getOwnPropertyDescriptors(Object.getPrototypeOf(this)),
    )) {
      if (typeof descriptor.get !== "function") {
        continue;
      }
      switch (key) {
        case "ifUsed":
        case "snippets":
          continue;
      }
      const snippet = (this as any)[key];
      invariant(snippet, key);
      invariant((snippet as any).usageSiteName, key);
      snippets.push(snippet);
    }

    for (const snippetMaybe of this.rdfjsNamedNodeSnippets.values()) {
      snippetMaybe.ifJust((snippet) => snippets.push(snippet));
    }

    return snippets
      .sort((left, right) =>
        left.usageSiteName.localeCompare(right.usageSiteName),
      )
      .map((snippet) => code`${snippet.ifUsed}`);
  }

  protected get snippets(): Snippets {
    return this;
  }

  rdfjsNamedNode(namedNode: NamedNode): Maybe<Snippet> {
    {
      const snippet = this.rdfjsNamedNodeSnippets.get(namedNode);
      if (snippet !== undefined) {
        return snippet;
      }
    }

    for (const [prefix, namespace] of Object.entries({
      rdf,
      rdfs,
      xsd,
    } as const)) {
      if (namedNode.value.startsWith(namespace[""].value)) {
        const variable = `${this.configuration.syntheticNamePrefix}${prefix}_${namedNode.value.substring(namespace[""].value.length)}`;
        const snippet = Maybe.of(
          conditionalOutput(
            variable,
            code`const ${variable} = ${this.imports.dataFactory}.namedNode(${literalOf(namedNode.value)})`,
          ),
        );
        this.rdfjsNamedNodeSnippets.set(namedNode, snippet);
        return snippet;
      }
    }
    this.rdfjsNamedNodeSnippets.set(namedNode, Maybe.empty());
    return Maybe.empty();
  }

  private snippet(snippetFactory: SnippetFactory): Snippet {
    return snippetFactory({
      configuration: this.configuration,
      imports: this.imports,
      logger: this.logger,
      rdfjsTermExpression: rdfjsTermExpression.bind({
        imports: this.imports,
        logger: this.logger,
        snippets: this,
      }),
      snippets: this,
      syntheticNamePrefix: this.configuration.syntheticNamePrefix,
    });
  }
}
