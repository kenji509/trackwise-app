package com.csit321g2.bainabai.trackwise.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.test.util.ReflectionTestUtils;

import com.csit321g2.bainabai.trackwise.entity.AnswerEntity;
import com.csit321g2.bainabai.trackwise.entity.AttemptEntity;
import com.csit321g2.bainabai.trackwise.entity.ChoiceEntity;
import com.csit321g2.bainabai.trackwise.entity.QuestionEntity;
import com.csit321g2.bainabai.trackwise.entity.QuizEntity;
import com.csit321g2.bainabai.trackwise.entity.Role;
import com.csit321g2.bainabai.trackwise.entity.UserEntity;
import com.csit321g2.bainabai.trackwise.repository.AnswerRepository;
import com.csit321g2.bainabai.trackwise.repository.AttemptRepository;
import com.csit321g2.bainabai.trackwise.repository.ChoiceRepository;
import com.csit321g2.bainabai.trackwise.repository.QuestionRepository;
import com.csit321g2.bainabai.trackwise.repository.QuizRepository;
import com.csit321g2.bainabai.trackwise.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AttemptServiceTest {

    @Mock
    AttemptRepository repo;

    @Mock
    AnswerRepository answerRepo;

    @Mock
    QuizRepository quizRepo;

    @Mock
    UserRepository userRepo;

    @Mock
    QuestionRepository questionRepo;

    @Mock
    ChoiceRepository choiceRepo;

    @InjectMocks
    AttemptService service;

    QuizEntity quiz;
    UserEntity student;
    QuestionEntity first;
    QuestionEntity second;

    @BeforeEach
    void setUp() {
        quiz = new QuizEntity("Algebra Basics Quiz", "", 10, null);
        ReflectionTestUtils.setField(quiz, "quizId", 7);
        student = new UserEntity("Demo Student", "student@example.com", "hash", Role.STUDENT, null);
        ReflectionTestUtils.setField(student, "userId", 9);
        first = question(1);
        second = question(2);
        List<ChoiceEntity> choices = List.of(
                choice(11, first, true),
                choice(12, first, false),
                choice(21, second, true),
                choice(22, second, false));

        when(quizRepo.findById(7)).thenReturn(Optional.of(quiz));
        when(userRepo.findById(9)).thenReturn(Optional.of(student));
        when(questionRepo.findByQuizQuizIdOrderByQuestionIdAsc(7)).thenReturn(List.of(first, second));
        when(choiceRepo.findByQuestionQuizQuizIdOrderByChoiceIdAsc(7)).thenReturn(choices);
        when(choiceRepo.findByQuestionQuestionIdInOrderByChoiceIdAsc(any())).thenReturn(choices);
        when(repo.save(any(AttemptEntity.class))).thenAnswer(call -> call.getArgument(0));
        when(answerRepo.saveAll(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void gradesWithTheStoredAnswerKeyNotTheClientsClaim() {
        ChoiceEntity wrongButClaimedRight = new ChoiceEntity("", true, null);
        ReflectionTestUtils.setField(wrongButClaimedRight, "choiceId", 22);

        AttemptEntity saved = service.submitAttempt(attempt(
                LocalDateTime.now().minusMinutes(2),
                answer(first, reference(11)),
                answer(second, wrongButClaimedRight)));

        assertThat(saved.getScore()).isEqualTo(1);
        assertThat(saved.getAnswers()).extracting(AnswerEntity::getCorrect).containsExactly(true, false);
        assertThat(saved.getAnswers()).extracting(answer -> answer.getCorrectChoice().getChoiceId()).containsExactly(11, 21);
        verify(repo).save(any(AttemptEntity.class));
    }

    @Test
    void anUnansweredQuestionCountsAsWrong() {
        AttemptEntity saved = service.submitAttempt(attempt(
                LocalDateTime.now().minusMinutes(2),
                answer(first, reference(11))));

        assertThat(saved.getScore()).isEqualTo(1);
        assertThat(saved.getAnswers()).hasSize(2);
        assertThat(saved.getAnswers()).extracting(AnswerEntity::getCorrect).containsExactly(true, false);
        assertThat(saved.getAnswers().get(1).getChoice()).isNull();
    }

    @Test
    void aSubmissionInsideTheGracePeriodIsSaved() {
        AttemptEntity saved = service.submitAttempt(attempt(
                LocalDateTime.now().minusMinutes(10).minusSeconds(20),
                answer(first, reference(11))));

        assertThat(saved.getScore()).isEqualTo(1);
        verify(repo).save(any(AttemptEntity.class));
    }

    @Test
    void aLateSubmissionIsRejectedAndNothingIsSaved() {
        assertThatThrownBy(() -> service.submitAttempt(attempt(
                LocalDateTime.now().minusMinutes(11),
                answer(first, reference(11)))))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Time limit of 10 minutes was exceeded!");

        verify(repo, never()).save(any(AttemptEntity.class));
        verify(answerRepo, never()).saveAll(any());
    }

    @Test
    void aMissingStartTimeIsRejected() {
        assertThatThrownBy(() -> service.submitAttempt(attempt(null, answer(first, reference(11)))))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Start time is required!");

        verify(repo, never()).save(any(AttemptEntity.class));
    }

    @Test
    void aStartTimeInTheFutureIsRejected() {
        assertThatThrownBy(() -> service.submitAttempt(attempt(
                LocalDateTime.now().plusMinutes(5),
                answer(first, reference(11)))))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Start time is in the future!");

        verify(repo, never()).save(any(AttemptEntity.class));
    }

    @Test
    void aSmallClockDriftIsTreatedAsNow() {
        AttemptEntity saved = service.submitAttempt(attempt(
                LocalDateTime.now().plusSeconds(10),
                answer(first, reference(11))));

        assertThat(saved.getStartedAt()).isEqualTo(saved.getSubmittedAt());
    }

    private QuestionEntity question(int id) {
        QuestionEntity question = new QuestionEntity("Question " + id, quiz, null);
        ReflectionTestUtils.setField(question, "questionId", id);
        return question;
    }

    private ChoiceEntity choice(int id, QuestionEntity question, boolean correct) {
        ChoiceEntity choice = new ChoiceEntity("Choice " + id, correct, question);
        ReflectionTestUtils.setField(choice, "choiceId", id);
        return choice;
    }

    private ChoiceEntity reference(int id) {
        ChoiceEntity choice = new ChoiceEntity();
        ReflectionTestUtils.setField(choice, "choiceId", id);
        return choice;
    }

    private AnswerEntity answer(QuestionEntity question, ChoiceEntity choice) {
        return new AnswerEntity(null, question, choice, false);
    }

    private AttemptEntity attempt(LocalDateTime startedAt, AnswerEntity... answers) {
        AttemptEntity attempt = new AttemptEntity(quiz, student, startedAt, null);
        attempt.setAnswers(List.of(answers));
        return attempt;
    }
}
