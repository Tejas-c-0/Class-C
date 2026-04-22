# ClassBridge Submission Writeup

## What problem are we solving?

In many classrooms, especially low-connectivity and multilingual ones, teachers repeatedly do the same cognitive work three times: first for the class, then again for struggling students, and then once more for parents or caregivers at home. A single worksheet or blackboard explanation often needs to be transformed into simpler language, differentiated practice, and a short family-facing summary.

That translation work is high-value but time-intensive. It is also the kind of work that often disappears first when a teacher has too many students, limited prep time, and unreliable internet.

ClassBridge is built for that exact gap.

## What is ClassBridge?

ClassBridge is a local-first classroom copilot that turns one classroom artifact into a grounded support pack for three audiences:

- the teacher
- the student
- the parent or caregiver

The artifact can be a blackboard photo, a worksheet image, or pasted lesson text. From that input, ClassBridge creates:

- a concise teacher mini-lesson plan
- differentiated support for emerging, on-track, and stretch learners
- a short parent-facing note that can be shared over low-end devices or read aloud

## Why Gemma 4?

Gemma 4 is a strong fit because the product needs a combination of capabilities:

- multimodal understanding for photos of classroom materials
- grounded reasoning over incomplete or messy real-world artifacts
- structured output for reliable lesson-pack generation
- local deployment for low-connectivity environments

This project is designed around Gemma 4 running locally through Ollama, with a demo mode included so the user can still present the workflow before the model environment is fully set up.

## How it works

The ClassBridge pipeline has four stages:

1. Artifact grounding
   The model extracts only what is visible or explicitly provided in the source artifact. Uncertain details are called out rather than invented.

2. Support-profile enrichment
   The system gathers grade-band defaults, connectivity constraints, assessment criteria, and language guidance through local tools and structured support profiles.

3. Pack generation
   Gemma 4 synthesizes the grounded evidence and the support profiles into a teacher plan, learner differentiation paths, and parent support.

4. Review and delivery
   The output includes uncertainties and recommended teacher review points so the teacher remains in control.

## Why this matters

ClassBridge is not trying to replace the teacher. It is trying to reduce repeated transformation work so the teacher can spend more time on direct instruction, coaching, and feedback.

This is especially meaningful in classrooms where:

- one teacher serves learners with mixed readiness levels
- students benefit from home-language support
- internet connectivity is inconsistent or unavailable
- parents need simple, actionable summaries rather than long explanations

## What makes this a good hackathon project?

This project is built to score well on the dimensions that usually matter in judged hackathons:

- Clear user and pain point
- Visually demo-friendly workflow
- Real product utility instead of generic chat
- Credible deployment pathway
- Strong social impact angle

The moment of transformation is easy to understand in a video:

> one blackboard photo goes in, and a structured support pack comes out

That makes the project easy for judges to evaluate and remember.

## Technical choices

The implementation is intentionally lightweight:

- Node-based server with no external npm dependencies
- local API integration path for Ollama
- structured JSON outputs for predictable rendering
- demo scenarios for fast storytelling and iteration

This keeps the repo easy to run, easy to inspect, and easy to extend.

## Local-first story

One of the biggest barriers in educational AI is the assumption of perfect cloud access. ClassBridge rejects that assumption. The product is intentionally designed so the local path is the primary path, not an afterthought.

That matters for:

- rural and semi-urban schools
- budget-constrained institutions
- privacy-sensitive classroom material
- teachers who cannot rely on stable bandwidth during instruction

## Safety and grounding

ClassBridge includes explicit grounding and teacher review steps:

- extracted evidence is shown back to the user
- uncertainties are preserved rather than hidden
- the model is asked not to invent invisible text
- parent-facing summaries are kept short and practical

This is important because educational assistance should support confidence, not create false authority.

## Impact potential

ClassBridge can start with classroom artifact transformation, but the same architecture can expand into:

- lesson recap voice notes
- individualized practice generation
- multilingual assessment feedback
- school-home communication support

In the short term, the value is teacher time saved and learner clarity improved. In the longer term, the platform can become a reusable local-first layer for inclusive classroom support.

## Track fit

Primary fit:

- Future of Education

Secondary fit:

- Digital Equity & Inclusivity
- Ollama special technology track

## What comes next

The next milestones after the hackathon would be:

- add stronger multilingual rendering for parent-facing output
- add teacher feedback loops to improve the generated pack
- add student voice input and read-aloud mode
- package the experience for low-cost tablets or school laptops

## Closing

ClassBridge is a practical, local-first Gemma 4 application built around a real classroom workflow. It demonstrates that a small, grounded AI system can create meaningful educational leverage when it is designed for teacher reality rather than ideal conditions.
