import js from '@eslint/js'
import globals from 'globals'
export default [
 {files:['src/**/*.js'],languageOptions:{globals:{...globals.browser,__TEST__:'readonly'}},
  rules:{...js.configs.recommended.rules,'no-unused-vars':['warn',{varsIgnorePattern:'^_$',args:'none'}],'no-control-regex':'off'}}
]
