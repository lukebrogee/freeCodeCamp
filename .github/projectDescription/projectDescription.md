# Project 3a. AI for Code Understanding
Identify a public repository on github that you are not familiar with. 

A good place to start could be here:

https://www.goodfirstissue.org/Links to an external site.
https://www.firsttimersonly.com/Links to an external site.
https://up-for-grabs.net/Links to an external site.
https://www.sourcepulse.org/Links to an external site.
You could also work on 

## 1. Create skills or subagents (aim for at least one of each) in Claude Code that support your goal of learning about a code-base.

### a. code to spec overview markdown: from the codebase to markdown giving an overview of the project

### b. question+answering- learn about the code through a question+answer skill that provides citations to lines and code files, and looks in README and github history for information

### c. code to visualizations of the code structure- go beyond the spec above and make a skill that visualizes code-bases in a format that allows you to learn about how the code works

### d. guided-tour : an interactive interface that gives you a guided tour of the codebase

### e. path tracing: given a question about how the code works, return a path trace that can be examined and potentially visualized

### f. examine githistory to understand reasons for sections of added code / visualize githistory associated with sections of code

### g. other tasks you identify

Skill or subagent?  Skills are instructions for tasks you want to do within a conversation with Claude.  Subagets are independently run in a separate context window and return a result.   Skills are a recipe for telling the current agent you work with to do something in your current chat.  Subagents are like specialists who go off to do a multi-step job outside of your main conversation.

You should describe and document the resulting skill or subagent, in a form that would allow someone else to use it, and publish the skill in github.   Also describe how you arrived at the skills- what attempts did you make, what worked and didnt, how did you know you were successful in designing these skills. 

Document specific instances of using your skills and subagents to learn things about the code base- show examples of each one in use.  

## 2. Use these sub-agents and skills to analyze and understand a code base. 

Document your learning in the following way: Have Claude write a pre-test for you to take on the code (be sure to do this in stages, where you have Claude translate code into specification files so it has a good data in its context window for writing this test).   

Take the pre-test before you look at the project with the assistance of your tools.  Then, use your skills and subagents to explore the repository.  At the end of the project, take the test again.

Publish the test and your pre-test and post-test results in your documentation.

So far, you have not done anything to modify the code. 

## 3. Take an identified issue (from working with Claude or in the repository).  And solve it on a local fork of the repo. 

Decide whether to solve it with AI assistance, with an AI agent or manually.  Solve the problem and validate results.  You must reference any published policy on AI contributions to the project (if one is available) in making your decision.  You may also reference literature on open-source and AI, in making your decision.   People are relying on you to do the right thing, so do your homework.  

New skills/subagents you may need:

See and evaluate the impact of the proposed changes
Identify code conventions to follow and verify that your change follows them
Ask Claude to document the impact of the change on the project.  