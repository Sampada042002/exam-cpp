
import { Question } from './types';

export const CATEGORIES = [
  "Enhancements",
  "Oops",
  "Operator Overloading",
  "Conversion",
  "Inheritance",
  "Late Binding",
  "File Handling",
  "Templates",
  "Exception"
];

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: "q1",
    category: "Enhancements",
    text: "What is the output?",
    codeSnippet: `const int a=124;
void main()
{
  const int* sample();
  int * const p=sample();
  cout<<*p;
}
const int* sample()
{ return (&a);
}`,
    options: ["Warning", "Compilation error", "output \"124\"", "garbage value"],
    correctAnswer: 1,
    explanation: "You cannot initialize a non-const pointer with the address of a const variable without an explicit cast. 'int * const p' is a constant pointer to a mutable integer, but 'sample()' returns a 'const int*'."
  },
  {
    id: "q2",
    category: "Enhancements",
    text: "What is the output?",
    codeSnippet: `#include<iostream.h>
void accept(int x,int y) { cout<<"in value method\\n"; }
void accept(int &p,int &q) { cout<<"in reference method\\n"; }
void main()
{
  int a=20,b=30;
  accept(a,b);
}`,
    options: ["output \"in reference method\"", "compilation error", "output \"in value method in reference method\"", "output \"in value method\""],
    correctAnswer: 1,
    explanation: "The call to 'accept(a, b)' is ambiguous because the compiler cannot decide whether to use the pass-by-value or pass-by-reference version. Both are valid candidates for the call."
  },
  {
    id: "q3",
    category: "Enhancements",
    text: "What is the output?",
    codeSnippet: `void fun(int ptr2) { ptr2=30; }
void main()
{
  int num=10;
  fun(num);
  cout<<num<<endl;
}`,
    options: ["10", "garbage value", "it will not compile", "30"],
    correctAnswer: 0,
    explanation: "The function 'fun' receives a copy of 'num' (pass-by-value). Changing 'ptr2' inside the function does not affect the original 'num' in 'main'."
  },
  {
    id: "q4",
    category: "Enhancements",
    text: "What is the output?",
    codeSnippet: `void main() {
  int* getAr();
  int *ptr;
  ptr=getAr();
  cout<<ptr[2]<<endl;
}
int* getAr() {
  int arr[4]={10,20,30,40};
  return arr;
}`,
    options: ["20", "30", "it will not compile", "warning"],
    correctAnswer: 3,
    explanation: "Returning the address of a local variable is undefined behavior. While it might compile with a warning, accessing that memory later is dangerous. However, the standard answer for this specific bank is 'warning' or 'garbage/undefined' depending on the compiler environment."
  },
  {
    id: "q5",
    category: "Oops",
    text: "Copy Constructor is called when:",
    options: ["Object is initialized using another object", "Object is assigned to another object", "A and B both", "none of the above"],
    correctAnswer: 0,
    explanation: "A copy constructor is used when a new object is created from an existing object. Assignment happens when both objects already exist."
  }
];
