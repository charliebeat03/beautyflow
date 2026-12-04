export type ThemeColors = {
  background:string;card:string;primary:string;secondary:string;textPrimary:string;textSecondary:string;border:string;success:string;warning:string;error:string;
};
export type Theme={colors:ThemeColors;transition:string};
export const lightTheme:Theme={colors:{
  background:'#FBF8F6',card:'#FFFFFF',primary:'#C96E8E',secondary:'#EAD6DE',textPrimary:'#302631',textSecondary:'#817783',border:'#EEE7EB',success:'#4E9A79',warning:'#B98535',error:'#C75D6C'
},transition:'220ms ease'};
export const darkTheme:Theme={colors:{
  background:'#171319',card:'#211B23',primary:'#E18BAA',secondary:'#493747',textPrimary:'#F7F0F4',textSecondary:'#B7AAB5',border:'#3A303B',success:'#70C39C',warning:'#E2B56D',error:'#ED8792'
},transition:'220ms ease'};
export const defaultTheme='SYSTEM';
