# Output Parsars
[for returing more customized and formated data response]

###########################################################################################################

# String Output Parsar
[Converts LLM response into plain string]

import { StringOutputParser } from "@langchain/core/output_parsers";

const parsar = new StringOutputParser();

const chain = prompt.pipe(model).pipe(parsar); // chain model + parsar

Example Output ->

>> Why did the dog sit in the shade? Because it didn’t want to be a hot dog!


############################################################################################################

# CommaSeparatedListOutputParser

[Seperate response into a list]

import { CommaSeparatedListOutputParser } from "@langchain/core/output_parsers";

const parsar = new CommaSeparatedListOutputParser();

const chain = prompt.pipe(model).pipe(parsar);

Example Output
>> ["joyful", "content", "cheerful", "delighted", "glad"]

############################################################################################################


# StructuredOutputParser
[Extracts structured fields (like JSON)]

import { StructuredOutputParser } from "langchain/output_parsers";

const parsar = StructuredOutputParser.fromNamesAndDescriptions({
        name : 'the name of the person',
        age : 'the age of the person'
    });

const format_instructions = parsar.getFormatInstructions();

const chain = prompt.pipe(model).pipe(parsar);

Example Output

>>  {
      "name": "Shwe Zin",
      "age": 23
    }


// We can customize the output format as we want.


